output "public_ip" {
  description = "Public IPv4 address of the application host"
  value       = aws_instance.app.public_ip
}

output "instance_id" {
  value = aws_instance.app.id
}
