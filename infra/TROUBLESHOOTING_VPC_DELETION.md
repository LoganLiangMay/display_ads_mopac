# Troubleshooting VPC Resource Deletion

## Issue: Resources Stuck in "Still destroying" State

When changing VPC CIDR, Terraform needs to destroy and recreate resources. Some resources can get stuck if dependencies aren't cleaned up first.

## Quick Diagnosis Commands

### Check what's using the security group:
```bash
# Replace sg-034b15370f86c901d with your actual security group ID
aws ec2 describe-network-interfaces \
  --filters "Name=group-id,Values=sg-034b15370f86c901d" \
  --query 'NetworkInterfaces[*].[NetworkInterfaceId,Status,Description,PrivateIpAddress]' \
  --output table
```

### Check what's using the subnet:
```bash
# Replace subnet-060c2124b63dc1623 with your actual subnet ID
aws ec2 describe-network-interfaces \
  --filters "Name=subnet-id,Values=subnet-060c2124b63dc1623" \
  --query 'NetworkInterfaces[*].[NetworkInterfaceId,Status,Description,PrivateIpAddress,Attachment.InstanceId]' \
  --output table
```

### Check ElastiCache clusters:
```bash
aws elasticache describe-cache-clusters \
  --query 'CacheClusters[*].[CacheClusterId,Status,CacheSubnetGroupName]' \
  --output table
```

### Check if MongoDB/EC2 instances are still running:
```bash
aws ec2 describe-instances \
  --filters "Name=vpc-id,Values=<old-vpc-id>" \
  --query 'Reservations[*].Instances[*].[InstanceId,State.Name,PrivateIpAddress]' \
  --output table
```

## Common Causes

### 1. ElastiCache (Redis) Still Running
ElastiCache creates network interfaces in the subnet and uses the security group.

**Solution:**
```bash
# Check if Redis cluster exists
aws elasticache describe-cache-clusters --show-cache-node-info

# If it exists, Terraform should destroy it, but you can manually delete if stuck:
# aws elasticache delete-cache-cluster --cache-cluster-id <cluster-id>
```

### 2. MongoDB/EC2 Instances
EC2 instances create ENIs that prevent subnet deletion.

**Solution:**
```bash
# List instances in the VPC
aws ec2 describe-instances --filters "Name=vpc-id,Values=<old-vpc-id>"

# Terminate if needed (Terraform should handle this, but check)
```

### 3. Lambda Functions in VPC
Lambda functions create ENIs that can persist for a while.

**Solution:**
```bash
# Check Lambda functions using the security group
aws lambda list-functions --query 'Functions[*].VpcConfig.SecurityGroupIds' --output table
```

### 4. Orphaned Network Interfaces
Sometimes ENIs get orphaned and need manual cleanup.

**Solution:**
```bash
# List all ENIs in the subnet
aws ec2 describe-network-interfaces \
  --filters "Name=subnet-id,Values=subnet-060c2124b63dc1623" \
  --query 'NetworkInterfaces[*].[NetworkInterfaceId,Status,Description]' \
  --output table

# If any are in "available" state and not attached, you can delete them:
# aws ec2 delete-network-interface --network-interface-id <eni-id>
```

## Recommended Approach

### Option 1: Wait it Out (Safest)
Sometimes AWS just takes a long time (15-20 minutes) to clean up ENIs, especially for:
- ElastiCache (can take 10-15 minutes)
- Lambda ENIs (can persist for 5-10 minutes after function deletion)
- EC2 instances (usually quick, but depends on instance state)

**If it's been less than 20 minutes, just wait.**

### Option 2: Check Terraform State
See what Terraform thinks is still there:

```bash
cd infra/
terraform state list | grep -E "(redis|mongo|bastion|elasticache)"
```

If these resources show as destroyed in state but AWS still has them, you might need to refresh:

```bash
terraform refresh -var-file=environments/dev.tfvars
```

### Option 3: Manual Cleanup (Last Resort)
If resources are truly stuck after 20+ minutes:

1. **Cancel the Terraform apply** (Ctrl+C)
2. **Manually delete dependent resources:**
   ```bash
   # Delete ElastiCache cluster
   aws elasticache delete-cache-cluster --cache-cluster-id <id>
   
   # Terminate EC2 instances
   aws ec2 terminate-instances --instance-ids <id>
   
   # Delete orphaned ENIs (be careful!)
   aws ec2 delete-network-interface --network-interface-id <eni-id>
   ```
3. **Re-run Terraform apply**

### Option 4: Force Destroy (Nuclear Option)
If everything is truly stuck:

```bash
# Remove resources from state (they'll be orphaned in AWS)
terraform state rm module.redis
terraform state rm module.mongo
terraform state rm module.bastion

# Then try destroy again
terraform destroy -var-file=environments/dev.tfvars

# Clean up orphaned resources manually in AWS console
```

## Prevention for Future

To avoid this in the future, ensure Terraform destroys resources in the correct order by using `depends_on` or by structuring modules so dependencies are clear.

## Current Status Check

Run these to see what's blocking:

```bash
# 1. Check ENIs in the subnet
aws ec2 describe-network-interfaces \
  --filters "Name=subnet-id,Values=subnet-060c2124b63dc1623"

# 2. Check security group references
aws ec2 describe-network-interfaces \
  --filters "Name=group-id,Values=sg-034b15370f86c901d"

# 3. Check ElastiCache
aws elasticache describe-cache-clusters

# 4. Check EC2 instances
aws ec2 describe-instances --filters "Name=vpc-id,Values=<old-vpc-id>"
```

