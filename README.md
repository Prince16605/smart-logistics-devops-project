# Ansible deployment

`deploy.yml` installs Docker Engine and the Compose plugin on Ubuntu EC2, copies monitoring configuration, then starts the services.

Run manually:

```bash
cp inventory.ini.example inventory.ini
# Replace YOUR_EC2_PUBLIC_IP and key path
ansible-playbook -i inventory.ini deploy.yml \
  -e "dockerhub_user=YOUR_DOCKERHUB_USER" \
  -e "image_tag=latest" \
  -e "mysql_password=STRONG_DB_PASSWORD" \
  -e "mysql_root_password=STRONG_ROOT_PASSWORD" \
  -e "grafana_admin_password=STRONG_GRAFANA_PASSWORD"
```

For production, do not store secrets in inventory or source control. Use Ansible Vault or a secrets manager.
