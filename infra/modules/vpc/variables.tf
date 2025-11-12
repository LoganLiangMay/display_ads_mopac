variable "name_prefix" {
  type = string
}

variable "azs" {
  type    = list(string)
  default = ["us-east-1a"]
}

variable "enable_nat" {
  type    = bool
  default = true
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC (must not overlap with Dispatcher VPC: 10.0.0.0/16)"
  type        = string
  default     = "10.1.0.0/16"
}
