variable "name_prefix" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "public_subnet_ids" {
  type = list(string)
}

variable "key_name" {
  type = string
}

# CIDR blocks for dev IPs (list so multiple devs can connect)
variable "dev_cidr_blocks" {
  description = "List of developer IP addresses allowed to SSH (e.g. [\"72.180.116.68/32\"])"
  type        = list(string)
}
