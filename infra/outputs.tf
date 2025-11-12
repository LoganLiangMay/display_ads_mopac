###############################################
# Root Outputs — Aggregates from all modules
###############################################

# --- MongoDB ---
output "mongo_private_ip" {
  description = "Private IP address of the MongoDB instance"
  value       = module.mongo.mongo_private_ip
}

output "mongo_public_dns" {
  description = "Public DNS name of the MongoDB EC2 instance (useful for SSH)"
  value       = try(module.mongo.mongo_public_dns, null)
}

output "mongo_instance_id" {
  description = "EC2 instance ID of the MongoDB host"
  value       = try(module.mongo.mongo_instance_id, null)
}

output "mongo_sg_id" {
  description = "Security Group ID for the MongoDB instance"
  value       = module.mongo.mongo_sg_id
}


# --- Redis (if you want consistency across modules) ---
# output "redis_endpoint" {
#   description = "Endpoint of the Redis instance"
#   value       = module.redis.redis_endpoint
# }

# --- VPC (optional, for visibility/debugging) ---
 output "vpc_id" {
   value = module.vpc.vpc_id
}
 output "private_subnet_ids" {
   value = module.vpc.private_subnet_ids 
}
