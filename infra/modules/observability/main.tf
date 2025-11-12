variable "name_prefix" {
  type = string
}

resource "aws_sns_topic" "alerts" {
  name = "${var.name_prefix}-alerts"

  tags = {
    Project = var.name_prefix
  }
}

resource "aws_cloudwatch_event_rule" "nightly" {
  name                = "${var.name_prefix}-nightly-sync"
  description         = "Nightly sync and maintenance placeholder"
  schedule_expression = "cron(0 3 * * ? *)"

  tags = {
    Project = var.name_prefix
  }
}

output "sns_topic_arn" {
  value = aws_sns_topic.alerts.arn
}

output "nightly_event_rule_arn" {
  value = aws_cloudwatch_event_rule.nightly.arn
}
