variable "env" {
  description = "Environment name (dev, stage, prod)"
  type        = string
}

variable "project" {
  description = "Project identifier"
  type        = string
  default     = "mopac-software"
}

variable "key_name" {
  description = "SSH key name to use for EC2 instances"
  type        = string
  default     = "mopac-software-ec2-key"
}

variable "dispatcher_vpc_id" {
  description = "VPC ID of the Dispatcher service (optional, for VPC peering)"
  type        = string
  default     = ""
}

variable "dispatcher_vpc_cidr" {
  description = "CIDR block of the Dispatcher VPC (required if dispatcher_vpc_id is set)"
  type        = string
  default     = ""
}

variable "vpc_cidr" {
  description = "CIDR block for your VPC (must not overlap with Dispatcher VPC: 10.0.0.0/16). Default: 10.1.0.0/16"
  type        = string
  default     = "10.1.0.0/16"
}
