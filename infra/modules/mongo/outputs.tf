output "mongo_private_ip" {
  description = "Private IP address of MongoDB instance"
  value       = aws_instance.mongo_ec2.private_ip
}

output "mongo_sg_id" {
  description = "Security group ID for MongoDB"
  value       = aws_security_group.mongo_sg.id
}

output "mongo_public_dns" {
  description = "Public DNS of MongoDB instance"
  value       = aws_instance.mongo_ec2.public_dns
}

output "mongo_instance_id" {
  description = "EC2 instance ID for MongoDB"
  value       = aws_instance.mongo_ec2.id
}
