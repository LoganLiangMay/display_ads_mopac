locals {
  buckets = {
    for svc in var.services :
    svc => "${var.name_prefix}-${svc}-bucket"
  }
}

resource "aws_s3_bucket" "service" {
  for_each = local.buckets

  bucket = each.value

  tags = {
    Name    = each.value
    Project = var.name_prefix
    Service = each.key
  }
}

resource "aws_s3_bucket_versioning" "service" {
  for_each = aws_s3_bucket.service

  bucket = each.value.id

  versioning_configuration {
    status = "Enabled"
  }
}

output "buckets" {
  value = local.buckets
}
