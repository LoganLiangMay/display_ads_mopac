variable "name_prefix" {
  type = string
}

# --------- Copy Refresh ----------
resource "aws_dynamodb_table" "copyrefresh_jobs" {
  name         = "${var.name_prefix}-copyrefresh-jobs"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "tenant_id"
  range_key    = "job_id"

  attribute {
    name = "tenant_id"
    type = "S"
  }

  attribute {
    name = "job_id"
    type = "S"
  }

  tags = {
    Service = "copy-refresh"
    Project = var.name_prefix
  }
}

# --------- Google Display ----------
resource "aws_dynamodb_table" "gdisplay_jobs" {
  name         = "${var.name_prefix}-gdisplay-jobs"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "tenant_id"
  range_key    = "job_id"

  attribute {
    name = "tenant_id"
    type = "S"
  }

  attribute {
    name = "job_id"
    type = "S"
  }

  tags = {
    Service = "google-display"
    Project = var.name_prefix
  }
}

# --------- Reporting ----------
resource "aws_dynamodb_table" "reporting_cache" {
  name         = "${var.name_prefix}-reporting-cache"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "tenant_id"
  range_key    = "report_key"

  attribute {
    name = "tenant_id"
    type = "S"
  }

  attribute {
    name = "report_key"
    type = "S"
  }

  tags = {
    Service = "reporting"
    Project = var.name_prefix
  }
}

# --------- Campaign Mgmt ----------
resource "aws_dynamodb_table" "campaign_mgmt" {
  name         = "${var.name_prefix}-campaign-mgmt"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "tenant_id"
  range_key    = "campaign_id"

  attribute {
    name = "tenant_id"
    type = "S"
  }

  attribute {
    name = "campaign_id"
    type = "S"
  }

  tags = {
    Service = "campaign-mgmt"
    Project = var.name_prefix
  }
}

# --------- Bulk ----------
resource "aws_dynamodb_table" "bulk_jobs" {
  name         = "${var.name_prefix}-bulk-jobs"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "tenant_id"
  range_key    = "job_id"

  attribute {
    name = "tenant_id"
    type = "S"
  }

  attribute {
    name = "job_id"
    type = "S"
  }

  tags = {
    Service = "bulk"
    Project = var.name_prefix
  }
}

# --------- Ad Fraud ----------
resource "aws_dynamodb_table" "ad_fraud" {
  name         = "${var.name_prefix}-ad-fraud"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "tenant_id"
  range_key    = "record_id"

  attribute {
    name = "tenant_id"
    type = "S"
  }

  attribute {
    name = "record_id"
    type = "S"
  }

  tags = {
    Service = "ad-fraud"
    Project = var.name_prefix
  }
}

# --------- Orchestrator Jobs Table ----------
resource "aws_dynamodb_table" "jobs" {
  name         = "${var.name_prefix}-jobs"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "tenant_id"
  range_key    = "job_id"

  attribute {
    name = "tenant_id"
    type = "S"
  }

  attribute {
    name = "job_id"
    type = "S"
  }

  # TTL for automatic cleanup (7 days)
  ttl {
    attribute_name = "expires_at"
    enabled        = true
  }

  tags = {
    Service = "orchestrator"
    Project = var.name_prefix
  }
}

output "tables" {
  value = {
    copyrefresh_jobs = aws_dynamodb_table.copyrefresh_jobs.name
    gdisplay_jobs    = aws_dynamodb_table.gdisplay_jobs.name
    reporting_cache  = aws_dynamodb_table.reporting_cache.name
    campaign_mgmt    = aws_dynamodb_table.campaign_mgmt.name
    bulk_jobs        = aws_dynamodb_table.bulk_jobs.name
    ad_fraud         = aws_dynamodb_table.ad_fraud.name
    jobs             = aws_dynamodb_table.jobs.name
  }
}
