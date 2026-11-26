# Deployment checklist

## Before Jenkins
- [ ] Create Docker Hub backend and frontend repositories.
- [ ] Add Jenkins credentials: `dockerhub-creds`, `aws-access-key-id`, `aws-secret-access-key`, `ec2-ssh-key`.
- [ ] Install Java 17, Maven, Node 20, Docker, Terraform, Ansible and AWS CLI on the Jenkins agent.
- [ ] Create an EC2 key pair in `ap-south-1`.
- [ ] Determine your public IP and use `IP/32` for `TF_VAR_admin_cidr`.
- [ ] Set strong MySQL and Grafana passwords.
- [ ] Ensure AWS IAM permissions are limited to required resources.

## Pipeline
- [ ] Create Jenkins Pipeline job from SCM.
- [ ] Select repository branch and root `Jenkinsfile`.
- [ ] Run pipeline with parameters.
- [ ] Confirm Docker Hub has both tagged images.
- [ ] Confirm Terraform outputs EC2 public IP.
- [ ] Confirm Ansible completes successfully.
- [ ] Open `http://EC2_PUBLIC_IP`.
- [ ] Open Grafana and Prometheus only from allowed admin IP.

## After deployment
- [ ] Change all demo passwords.
- [ ] Check container logs and health endpoints.
- [ ] Configure TLS and authentication before external use.
- [ ] Destroy resources when finished to avoid ongoing AWS charges.
