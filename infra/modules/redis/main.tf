resource "aws_elasticache_subnet_group" "this" {
  name       = "${var.name_prefix}-redis-subnets"
  subnet_ids = var.subnet_ids
}

resource "aws_elasticache_cluster" "this" {
  cluster_id           = "${var.name_prefix}-redis"
  engine               = "redis"
  engine_version       = "7.0"
  node_type            = "cache.t3.micro"
  num_cache_nodes      = 1
  subnet_group_name    = aws_elasticache_subnet_group.this.name
  security_group_ids   = [var.app_security_group_id]
  port                 = 6379
  parameter_group_name = "default.redis7"

  tags = {
    Name    = "${var.name_prefix}-redis"
    Project = var.name_prefix
  }
}

output "endpoint" {
  value = aws_elasticache_cluster.this.cache_nodes[0].address
}
