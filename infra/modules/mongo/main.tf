###############################################
# MongoDB (Single EC2, 3-node Replica Set)
###############################################

resource "aws_security_group" "mongo_sg" {
  name        = "${var.name_prefix}-mongo-sg"
  description = "Allow internal MongoDB access"
  vpc_id      = var.vpc_id

  ingress {
    description = "Allow internal MongoDB traffic"
    from_port   = 27017
    to_port     = 27019
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr_block]
  }

  ingress {
    description = "Allow SSH from my workstation"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["72.180.116.68/32"]
  }


  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.name_prefix}-mongo-sg"
  }
}

###############################################
# EC2 Instance (ARM, t4g.large)
###############################################

data "aws_ami" "ubuntu_arm" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-arm64-server-*"]
  }
}

resource "aws_instance" "mongo_ec2" {
  ami                    = data.aws_ami.ubuntu_arm.id
  instance_type          = "t4g.large"
  subnet_id              = element(var.subnet_ids, 0)
  vpc_security_group_ids = [aws_security_group.mongo_sg.id]
  key_name               = var.key_name
  associate_public_ip_address = true

  root_block_device {
    volume_size = 40
    volume_type = "gp3"
    iops        = 3000
    throughput  = 125
  }

  ###############################################
  # user_data: Install + Configure 3-node Replica
  ###############################################
  user_data = <<-EOF
    #!/bin/bash
    set -e
    apt-get update -y
    apt-get install -y wget gnupg curl

    # MongoDB 7.0 ARM64
    wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | apt-key add -
    echo "deb [ arch=arm64,amd64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-7.0.list
    apt-get update -y
    apt-get install -y mongodb-org jq

    systemctl stop mongod
    mkdir -p /data/rs1 /data/rs2 /data/rs3
    chown -R mongodb:mongodb /data/rs*

    # Create separate systemd service units for each instance
    cat >/etc/systemd/system/mongod1.service <<'EOT'
    [Unit]
    Description=MongoDB Replica 1
    After=network.target
    [Service]
    ExecStart=/usr/bin/mongod --replSet rs0 --port 27017 --dbpath /data/rs1 --bind_ip 0.0.0.0
    User=mongodb
    [Install]
    WantedBy=multi-user.target
    EOT

    cat >/etc/systemd/system/mongod2.service <<'EOT'
    [Unit]
    Description=MongoDB Replica 2
    After=network.target
    [Service]
    ExecStart=/usr/bin/mongod --replSet rs0 --port 27018 --dbpath /data/rs2 --bind_ip 0.0.0.0
    User=mongodb
    [Install]
    WantedBy=multi-user.target
    EOT

    cat >/etc/systemd/system/mongod3.service <<'EOT'
    [Unit]
    Description=MongoDB Replica 3
    After=network.target
    [Service]
    ExecStart=/usr/bin/mongod --replSet rs0 --port 27019 --dbpath /data/rs3 --bind_ip 0.0.0.0
    User=mongodb
    [Install]
    WantedBy=multi-user.target
    EOT

    systemctl daemon-reload
    systemctl enable mongod1 mongod2 mongod3
    systemctl start mongod1 mongod2 mongod3

    # Wait for all to come up, then init replica set
    sleep 10
    mongosh --port 27017 --eval '
      rs.initiate({
        _id: "rs0",
        members: [
          { _id: 0, host: "localhost:27017" },
          { _id: 1, host: "localhost:27018" },
          { _id: 2, host: "localhost:27019" }
        ]
      });
    '
  EOF

  tags = {
    Name = "${var.name_prefix}-mongo"
    Role = "mongodb"
  }
}
