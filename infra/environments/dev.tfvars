env     = "dev"
project = "mopac-software"

# VPC Configuration
# ⚠️ IMPORTANT: Your VPC CIDR must NOT overlap with Dispatcher VPC (10.0.0.0/16)
# Changing this will recreate the VPC (destructive operation if VPC already exists)
vpc_cidr = "10.1.0.0/16"  # Changed from 10.0.0.0/16 to avoid overlap with Dispatcher

# VPC Peering to Dispatcher (enabled to avoid NAT charges)
dispatcher_vpc_id   = "vpc-05e523c8e1ac995a0"
dispatcher_vpc_cidr = "10.0.1.0/24"  # Dispatcher subnet CIDR
