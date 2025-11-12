locals {
  # e.g. "mopac-software-dev"
  name_prefix = "${var.project}-${var.env}"
}

# 1) VPC (single AZ MVP, expandable later)
module "vpc" {
  source = "./modules/vpc"

  name_prefix = local.name_prefix
  azs         = ["us-east-1a"] # later: ["us-east-1a", "us-east-1b"]
  enable_nat  = true
  vpc_cidr    = var.vpc_cidr
}

# 2) Cognito reference (existing pool: shared-sam-<env>-user-pool)
module "cognito_ref" {
  source       = "./modules/cognito_ref"
  user_pool_id = "us-east-1_FA62iLyCN" # replace with your real ID
}

# 3) IAM (shared SAM role)
module "iam" {
  source = "./modules/iam"

  name_prefix = local.name_prefix
}

# 4) DynamoDB tables
module "dynamodb" {
  source = "./modules/dynamodb"

  name_prefix = local.name_prefix
}

# 5) S3 buckets per service
module "s3" {
  source = "./modules/s3"

  name_prefix = local.name_prefix
  services    = ["google-display", "reporting", "copy-refresh", "bulk", "logs", "frontend"]
}

# 6) Redis (ElastiCache)
module "redis" {
  source = "./modules/redis"

  name_prefix           = local.name_prefix
  vpc_id                = module.vpc.vpc_id
  subnet_ids            = module.vpc.private_subnet_ids
  app_security_group_id = module.vpc.app_sg_id
}

# 7) Observability / scheduling stubs
module "observability" {
  source = "./modules/observability"

  name_prefix = local.name_prefix
}

# 10) SQS FIFO Queues for Orchestrator
module "sqs" {
  source = "./modules/sqs"

  name_prefix = local.name_prefix
}

# 8) MongoDB
module "mongo" {
  source = "./modules/mongo"
  vpc_id = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnet_ids
  key_name = var.key_name

  name_prefix = local.name_prefix 
}

# 9) Bastion Host
module "bastion" {
  source            = "./modules/bastion"
  name_prefix       = local.name_prefix
  vpc_id            = module.vpc.vpc_id
  public_subnet_ids = module.vpc.public_subnet_ids
  key_name          = var.key_name
  dev_cidr_blocks   = ["72.180.116.68/32", "203.0.113.45/32", "162.206.172.65/32"] # your team's IPs
}

# 10) VPC Peering to Dispatcher (optional)
resource "aws_vpc_peering_connection" "dispatcher" {
  count       = var.dispatcher_vpc_id != "" ? 1 : 0
  vpc_id      = module.vpc.vpc_id
  peer_vpc_id = var.dispatcher_vpc_id
  auto_accept = true

  tags = {
    Name    = "${local.name_prefix}-to-dispatcher"
    Project = local.name_prefix
  }
}

# Route from your VPC to Dispatcher VPC
resource "aws_route" "to_dispatcher" {
  count                     = var.dispatcher_vpc_id != "" ? 1 : 0
  route_table_id            = module.vpc.private_route_table_id
  destination_cidr_block    = var.dispatcher_vpc_cidr
  vpc_peering_connection_id = aws_vpc_peering_connection.dispatcher[0].id
}

# Security group rule allowing outbound HTTPS to Dispatcher
resource "aws_security_group_rule" "to_dispatcher" {
  count             = var.dispatcher_vpc_id != "" ? 1 : 0
  type              = "egress"
  from_port         = 443
  to_port           = 443
  protocol          = "tcp"
  cidr_blocks       = [var.dispatcher_vpc_cidr]
  security_group_id = module.vpc.app_sg_id
  description       = "Allow HTTPS to Dispatcher VPC"
}

# Security group rule allowing outbound HTTP to Dispatcher (if using HTTP internally)
resource "aws_security_group_rule" "to_dispatcher_http" {
  count             = var.dispatcher_vpc_id != "" ? 1 : 0
  type              = "egress"
  from_port         = 80
  to_port           = 80
  protocol          = "tcp"
  cidr_blocks       = [var.dispatcher_vpc_cidr]
  security_group_id = module.vpc.app_sg_id
  description       = "Allow HTTP to Dispatcher VPC"
}


# Useful outputs

output "app_security_group_id" {
  value = module.vpc.app_sg_id
}

output "sam_service_role_arn" {
  value = module.iam.sam_service_role_arn
}

output "dynamodb_tables" {
  value = module.dynamodb.tables
}

output "s3_buckets" {
  value = module.s3.buckets
}

output "redis_endpoint" {
  value = module.redis.endpoint
}

output "cognito_user_pool_id" {
  value = module.cognito_ref.user_pool_id
}

output "sns_topic_arn" {
  value = module.observability.sns_topic_arn
}

output "vpc_peering_connection_id" {
  value       = var.dispatcher_vpc_id != "" ? aws_vpc_peering_connection.dispatcher[0].id : null
  description = "VPC peering connection ID to Dispatcher (if configured)"
}
