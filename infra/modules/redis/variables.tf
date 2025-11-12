variable "name_prefix" {
  description = "Project/environment prefix (e.g. mopac-software-dev)"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID for the ElastiCache subnet group"
  type        = string
}

variable "subnet_ids" {
  description = "Private subnet IDs for Redis subnet group"
  type        = list(string)
}

variable "app_security_group_id" {
  description = "Security group ID for Redis access"
  type        = string
}
