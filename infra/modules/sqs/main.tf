variable "name_prefix" {
  type        = string
  description = "Name prefix for resources (e.g., mopac-software-dev)"
}

variable "visibility_timeout" {
  type        = number
  default     = 300
  description = "Visibility timeout in seconds for queues"
}

variable "message_retention_period" {
  type        = number
  default     = 345600
  description = "Message retention period in seconds (4 days default)"
}

variable "max_receive_count" {
  type        = number
  default     = 3
  description = "Maximum number of times a message can be received before moving to DLQ"
}

# --------- Campaigns Queue ----------
resource "aws_sqs_queue" "campaigns_queue" {
  name                        = "${var.name_prefix}-campaigns-queue.fifo"
  fifo_queue                  = true
  content_based_deduplication = true
  visibility_timeout_seconds  = var.visibility_timeout
  message_retention_seconds   = var.message_retention_period

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.campaigns_dlq.arn
    maxReceiveCount     = var.max_receive_count
  })

  tags = {
    Service = "campaigns"
    Project = var.name_prefix
  }
}

resource "aws_sqs_queue" "campaigns_dlq" {
  name                      = "${var.name_prefix}-campaigns-dlq.fifo"
  fifo_queue                = true
  content_based_deduplication = true
  message_retention_seconds = 1209600 # 14 days

  tags = {
    Service = "campaigns"
    Project = var.name_prefix
    Type    = "dlq"
  }
}

# --------- Copy Refresh Queue ----------
resource "aws_sqs_queue" "copy_refresh_queue" {
  name                        = "${var.name_prefix}-copy-refresh-queue.fifo"
  fifo_queue                  = true
  content_based_deduplication = true
  visibility_timeout_seconds  = var.visibility_timeout
  message_retention_seconds   = var.message_retention_period

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.copy_refresh_dlq.arn
    maxReceiveCount     = var.max_receive_count
  })

  tags = {
    Service = "copy-refresh"
    Project = var.name_prefix
  }
}

resource "aws_sqs_queue" "copy_refresh_dlq" {
  name                      = "${var.name_prefix}-copy-refresh-dlq.fifo"
  fifo_queue                = true
  content_based_deduplication = true
  message_retention_seconds = 1209600 # 14 days

  tags = {
    Service = "copy-refresh"
    Project = var.name_prefix
    Type    = "dlq"
  }
}

# --------- Reporting Queue ----------
resource "aws_sqs_queue" "reporting_queue" {
  name                        = "${var.name_prefix}-reporting-queue.fifo"
  fifo_queue                  = true
  content_based_deduplication = true
  visibility_timeout_seconds  = var.visibility_timeout
  message_retention_seconds   = var.message_retention_period

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.reporting_dlq.arn
    maxReceiveCount     = var.max_receive_count
  })

  tags = {
    Service = "reporting"
    Project = var.name_prefix
  }
}

resource "aws_sqs_queue" "reporting_dlq" {
  name                      = "${var.name_prefix}-reporting-dlq.fifo"
  fifo_queue                = true
  content_based_deduplication = true
  message_retention_seconds = 1209600 # 14 days

  tags = {
    Service = "reporting"
    Project = var.name_prefix
    Type    = "dlq"
  }
}

# --------- Fraudguard Queue ----------
resource "aws_sqs_queue" "fraudguard_queue" {
  name                        = "${var.name_prefix}-fraudguard-queue.fifo"
  fifo_queue                  = true
  content_based_deduplication = true
  visibility_timeout_seconds  = var.visibility_timeout
  message_retention_seconds   = var.message_retention_period

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.fraudguard_dlq.arn
    maxReceiveCount     = var.max_receive_count
  })

  tags = {
    Service = "fraudguard"
    Project = var.name_prefix
  }
}

resource "aws_sqs_queue" "fraudguard_dlq" {
  name                      = "${var.name_prefix}-fraudguard-dlq.fifo"
  fifo_queue                = true
  content_based_deduplication = true
  message_retention_seconds = 1209600 # 14 days

  tags = {
    Service = "fraudguard"
    Project = var.name_prefix
    Type    = "dlq"
  }
}

