variable "aws_region" {
  description = "AWS region for the lab"
  type        = string
  default     = "ap-south-1"
}

variable "key_name" {
  description = "Name of an existing EC2 key pair in the selected region"
  type        = string
}

variable "admin_cidr" {
  description = "Your public IP/CIDR allowed to SSH and access monitoring, e.g. 203.0.113.10/32"
  type        = string
}

variable "instance_type" {
  type    = string
  default = "t3.micro"
}
