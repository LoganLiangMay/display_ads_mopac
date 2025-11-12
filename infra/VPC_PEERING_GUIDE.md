# VPC Peering to Dispatcher Guide

This guide explains how to set up VPC peering between your mopac-software VPC and the Dispatcher VPC.

## Current Configuration Status

✅ **Already Configured:**
- Your VPC CIDR: `10.1.0.0/16` (changed from `10.0.0.0/16` to avoid overlap)
- Dispatcher VPC ID: `vpc-05e523c8e1ac995a0`
- Dispatcher subnet CIDR: `10.0.1.0/24` (where ECS service runs)

## When to Use VPC Peering

According to the NEWMARIN_INTEGRATION_GUIDE.md:
- **Use HTTPS (no peering):** Traffic < 100GB/month, simpler setup
- **Use VPC Peering:** Traffic > 100GB/month, lower data transfer costs (~$0.01/GB savings)
- **Your use case:** Avoiding NAT gateway charges for Dispatcher traffic

## Next Steps

### Step 1: Review Terraform Plan

Before applying, review what will be created:

```bash
cd infra/
terraform plan -var-file=environments/dev.tfvars
```

This will show:
- VPC recreation (from `10.0.0.0/16` to `10.1.0.0/16`) - **⚠️ DESTRUCTIVE**
- VPC peering connection creation
- Route table updates
- Security group rule additions

**⚠️ Important:** Changing the VPC CIDR will recreate the VPC and all resources. Make sure you're ready for this.

### Step 2: Apply Terraform Changes

```bash
cd infra/
terraform apply -var-file=environments/dev.tfvars
```

This will create:
- ✅ VPC with new CIDR `10.1.0.0/16` (recreated)
- ✅ VPC peering connection between your VPC and Dispatcher VPC
- ✅ Route in your private route table to reach Dispatcher subnet (`10.0.1.0/24`)
- ✅ Security group rules allowing HTTPS (443) and HTTP (80) to Dispatcher subnet

**After apply completes:**
1. Note the peering connection ID from Terraform output
2. Get your new VPC ID from Terraform output
3. Share these with the Dispatcher team for Step 3

### Step 3: Coordinate with Dispatcher Team (REQUIRED)

**Critical:** The Dispatcher VPC needs routes back to your VPC. The Dispatcher team must add:

1. **Route in Dispatcher's private route table:**
   ```hcl
   resource "aws_route" "to_mopac_vpc" {
     route_table_id            = <dispatcher_private_route_table_id>
     destination_cidr_block    = "10.1.0.0/16"  # Your NEW VPC CIDR
     vpc_peering_connection_id = <peering_connection_id>  # From Terraform output
   }
   ```

2. **Security group rule on Dispatcher ALB/ECS to allow inbound:**
   ```hcl
   resource "aws_security_group_rule" "from_mopac_vpc" {
     type              = "ingress"
     from_port         = 3000  # Dispatcher port (or 80/443 if using ALB)
     to_port           = 3000
     protocol          = "tcp"
     cidr_blocks       = ["10.1.0.0/16"]  # Your NEW VPC CIDR
     security_group_id = <dispatcher_security_group_id>
     description       = "Allow inbound from mopac-software VPC"
   }
   ```

**Information to share with Dispatcher team:**
- Peering connection ID: `pcx-xxxxx` (from `terraform output vpc_peering_connection_id`)
- Your VPC CIDR: `10.1.0.0/16`
- Your VPC ID: `vpc-xxxxx` (from `terraform output` or AWS console)

**Note:** You cannot modify Dispatcher infrastructure - coordinate with the Dispatcher team to add these routes.

### Step 4: Find Dispatcher Internal ALB DNS Name

Once peering is active, find the Dispatcher's internal ALB DNS name:

```bash
# Find the Dispatcher ALB (should be internal scheme)
aws elbv2 describe-load-balancers \
  --query 'LoadBalancers[?contains(LoadBalancerName, `dispatcher`) || contains(LoadBalancerName, `Dispatcher`)].{Name:LoadBalancerName,DNS:DNSName,Scheme:Scheme}' \
  --output table
```

Or if you know the ALB name pattern:
```bash
aws elbv2 describe-load-balancers \
  --query 'LoadBalancers[*].{Name:LoadBalancerName,DNS:DNSName,Scheme:Scheme}' \
  --output table
```

Look for an ALB with `Scheme: internal` - that's the one you'll use.

### Step 5: Update Service Configuration

Update your service's `DISPATCHER_ENDPOINT` environment variable to use the internal ALB DNS name:

**In your SAM template or service environment variables:**

```yaml
# Before (HTTPS over internet - goes through NAT)
DISPATCHER_ENDPOINT: https://dispatcher.newmarin.internal

# After (VPC peering - direct connection, no NAT charges)
DISPATCHER_ENDPOINT: http://dispatcher-alb-123456789.us-east-1.elb.amazonaws.com
```

**Note:** Use `http://` not `https://` for internal ALB (unless Dispatcher has internal SSL configured).

Or use a Route53 private hosted zone for cleaner DNS:
```yaml
DISPATCHER_ENDPOINT: http://dispatcher.internal
```

## Verification

### Test Connectivity

From a Lambda or EC2 instance in your VPC:

```bash
# Test HTTP connectivity
curl -v http://<dispatcher-alb-dns-name>/health

# Test HTTPS if Dispatcher supports it
curl -v https://<dispatcher-alb-dns-name>/health
```

### Check Routes

```bash
# View route table
aws ec2 describe-route-tables \
  --route-table-ids <your-private-route-table-id> \
  --query 'RouteTables[0].Routes'

# Should see a route to Dispatcher VPC CIDR via peering connection
```

### Check Security Groups

```bash
# Verify security group allows outbound to Dispatcher
aws ec2 describe-security-groups \
  --group-ids <your-app-security-group-id> \
  --query 'SecurityGroups[0].IpPermissionsEgress'
```

## Troubleshooting

### Issue: Cannot reach Dispatcher after peering

**Checklist:**
1. ✅ VPC peering connection status is `active`
   ```bash
   aws ec2 describe-vpc-peering-connections \
     --vpc-peering-connection-ids <peering-connection-id> \
     --query 'VpcPeeringConnections[0].Status.Code'
   ```

2. ✅ Route exists in your private route table
   ```bash
   aws ec2 describe-route-tables \
     --route-table-ids <your-private-route-table-id> \
     --query 'RouteTables[0].Routes[?DestinationCidrBlock==`<dispatcher-cidr>`]'
   ```

3. ✅ Route exists in Dispatcher VPC route table (check with Dispatcher team)

4. ✅ Security group allows outbound to Dispatcher CIDR
   ```bash
   aws ec2 describe-security-groups \
     --group-ids <your-app-security-group-id> \
     --query 'SecurityGroups[0].IpPermissionsEgress[?IpRanges[?CidrIp==`<dispatcher-cidr>/32`]]'
   ```

5. ✅ Dispatcher security group allows inbound from your VPC CIDR

6. ✅ Dispatcher ALB is in private subnets (not public)

### Issue: CIDR conflicts

✅ **Resolved:** Your VPC CIDR has been changed from `10.0.0.0/16` to `10.1.0.0/16` to avoid overlap with Dispatcher VPC (`10.0.0.0/16`).

**Note:** This change recreates the VPC, which is why it's a destructive operation.

### Issue: Auto-accept failed

If `auto_accept = true` fails, it means:
- The peering connection is in a different AWS account, OR
- You don't have permissions to accept peering connections

**Solution:** Manually accept the peering connection:
```bash
aws ec2 accept-vpc-peering-connection \
  --vpc-peering-connection-id <peering-connection-id>
```

## Cost Considerations

- **VPC Peering:** No hourly charge, but data transfer costs apply
- **Data Transfer:** ~$0.01/GB for cross-VPC traffic (cheaper than internet egress)
- **Break-even:** VPC peering is cost-effective when traffic > 100GB/month

## Security Best Practices

1. **Least Privilege:** Only allow necessary ports (80, 443) in security groups
2. **CIDR Restrictions:** Use specific CIDR blocks, not `0.0.0.0/0`
3. **Monitoring:** Enable VPC Flow Logs to monitor peering traffic
4. **Documentation:** Document peering connections and their purposes

## Summary Checklist

- [x] VPC CIDR changed to `10.1.0.0/16` (non-overlapping)
- [x] Dispatcher VPC ID and CIDR configured in `dev.tfvars`
- [ ] Run `terraform plan` to review changes
- [ ] Run `terraform apply` to create peering connection
- [ ] Share peering connection ID and VPC CIDR with Dispatcher team
- [ ] Dispatcher team adds return route (`10.1.0.0/16` → peering connection)
- [ ] Dispatcher team adds security group rule (allow inbound from `10.1.0.0/16`)
- [ ] Find Dispatcher internal ALB DNS name
- [ ] Update service `DISPATCHER_ENDPOINT` to use internal ALB
- [ ] Test connectivity from Lambda/ECS to Dispatcher
- [ ] Verify no NAT charges for Dispatcher traffic

## Disabling VPC Peering

To disable VPC peering, simply remove or comment out the variables in `dev.tfvars`:

```hcl
# dispatcher_vpc_id   = ""  # Empty string disables peering
# dispatcher_vpc_cidr = ""
```

Then run `terraform apply` to remove the peering connection and routes.

## Additional Resources

- [AWS VPC Peering Documentation](https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html)
- [NEWMARIN_INTEGRATION_GUIDE.md](../NEWMARIN_INTEGRATION_GUIDE.md) - Section 1 (Architecture Overview)
- [AI_AGENT_COMPANION.md](../AI_AGENT_COMPANION.md) - Section 2 (Example Prompts)

