variable "name_prefix" {
  description = "Prefix for naming AWS resources"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID to deploy into"
  type        = string
}

variable "vpc_cidr_block" {
  description = "VPC CIDR block for SG internal rules"
  type        = string
  default     = "10.0.0.0/16"
}

variable "subnet_ids" {
  description = "List of private subnet IDs to deploy Mongo into"
  type        = list(string)
}

variable "key_name" {
  description = "SSH key name for EC2 access"
  type        = string
}
