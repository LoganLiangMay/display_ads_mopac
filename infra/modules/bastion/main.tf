###############################################
# Bastion Host (Public Subnet, SSH-only)
###############################################

resource "aws_security_group" "bastion_sg" {
  name        = "${var.name_prefix}-bastion-sg"
  description = "Allow SSH from dev IPs and internal VPC traffic"
  vpc_id      = var.vpc_id

  # SSH from dev IPs
  ingress {
    description = "Allow SSH from dev workstations"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = var.dev_cidr_blocks
  }

  # Allow bastion to reach internal VPC (Mongo, etc.)
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["10.0.0.0/16"]
  }

  tags = { Name = "${var.name_prefix}-bastion-sg" }
}

data "aws_ami" "ubuntu_latest" {
  most_recent = true
  owners      = ["099720109477"]
  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }
}

resource "aws_instance" "bastion" {
  ami                    = data.aws_ami.ubuntu_latest.id
  instance_type          = "t3.micro"
  subnet_id              = element(var.public_subnet_ids, 0)
  vpc_security_group_ids = [aws_security_group.bastion_sg.id]
  associate_public_ip_address = true
  key_name               = var.key_name

  tags = {
    Name = "${var.name_prefix}-bastion"
    Role = "bastion"
  }
}
