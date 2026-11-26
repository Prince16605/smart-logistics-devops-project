# Terraform AWS infrastructure

Creates an EC2 host in the default VPC and subnet in the selected AWS region. It creates a security group and attaches an existing EC2 key pair.

Set `admin_cidr` to your own public IP `/32`; SSH, Prometheus and Grafana are not open to the whole internet.

```bash
terraform init
terraform validate
terraform plan -var="key_name=YOUR_KEY_PAIR" -var="admin_cidr=YOUR_IP/32"
terraform apply -var="key_name=YOUR_KEY_PAIR" -var="admin_cidr=YOUR_IP/32"
```
