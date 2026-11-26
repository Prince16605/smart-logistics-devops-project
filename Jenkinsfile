
pipeline {
  agent any
  options { timestamps(); disableConcurrentBuilds() }
  parameters {
    string(name: 'DOCKERHUB_USER', defaultValue: 'your-dockerhub-username', description: 'Docker Hub username')
    string(name: 'TF_VAR_key_name', defaultValue: 'your-existing-keypair', description: 'Existing EC2 key pair name')
    string(name: 'TF_VAR_admin_cidr', defaultValue: 'YOUR_PUBLIC_IP/32', description: 'Your public IP/CIDR')
    password(name: 'MYSQL_PASSWORD', defaultValue: '', description: 'Lab DB password')
    password(name: 'MYSQL_ROOT_PASSWORD', defaultValue: '', description: 'Lab MySQL root password')
    password(name: 'GRAFANA_ADMIN_PASSWORD', defaultValue: '', description: 'Grafana admin password')
  }
  environment {
    AWS_DEFAULT_REGION = 'ap-south-1'
    IMAGE_TAG = "${BUILD_NUMBER}"
    BACKEND_IMAGE = "${params.DOCKERHUB_USER}/smart-logistics-backend"
    FRONTEND_IMAGE = "${params.DOCKERHUB_USER}/smart-logistics-frontend"
  }
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Test Backend') { steps { dir('backend') { sh 'mvn -B test' } } }
    stage('Build Frontend') { steps { dir('frontend') { sh 'npm ci || npm install'; sh 'npm test'; sh 'npm run build' } } }
    stage('Build Docker Images') {
      steps {
        sh '''
          docker build -t "$BACKEND_IMAGE:$IMAGE_TAG" ./backend
          docker build -t "$FRONTEND_IMAGE:$IMAGE_TAG" ./frontend
        '''
      }
    }
    stage('Push to Docker Hub') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DH_USER', passwordVariable: 'DH_TOKEN')]) {
          sh '''
            echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin
            docker push "$BACKEND_IMAGE:$IMAGE_TAG"
            docker push "$FRONTEND_IMAGE:$IMAGE_TAG"
            docker logout
          '''
        }
      }
    }
    stage('Terraform Provision') {
      steps {
        withCredentials([
          string(credentialsId: 'aws-access-key-id', variable: 'AWS_ACCESS_KEY_ID'),
          string(credentialsId: 'aws-secret-access-key', variable: 'AWS_SECRET_ACCESS_KEY')
        ]) {
          dir('infra/terraform') {
            sh '''
              terraform init
              terraform validate
              terraform apply -auto-approve -var="key_name=${TF_VAR_key_name}" -var="admin_cidr=${TF_VAR_admin_cidr}"
              terraform output -raw public_ip > ../../ec2_public_ip.txt
            '''
          }
        }
      }
    }
    stage('Deploy using Ansible') {
      steps {
        withCredentials([sshUserPrivateKey(credentialsId: 'ec2-ssh-key', keyFileVariable: 'SSH_KEY')]) {
          withEnv([
            "DH_USER_PARAM=${params.DOCKERHUB_USER}",
            "DB_PASS_PARAM=${params.MYSQL_PASSWORD}",
            "DB_ROOT_PASS_PARAM=${params.MYSQL_ROOT_PASSWORD}",
            "GRAFANA_PASS_PARAM=${params.GRAFANA_ADMIN_PASSWORD}"
          ]) {
            sh '''
              EC2_IP=$(cat ec2_public_ip.txt)
              cat > ansible/inventory.ini <<EOF
[logistics]
${EC2_IP} ansible_user=ubuntu ansible_ssh_private_key_file=${SSH_KEY}
EOF
              ansible-playbook -i ansible/inventory.ini ansible/deploy.yml \
                -e "dockerhub_user=$DH_USER_PARAM" \
                -e "image_tag=$IMAGE_TAG" \
                -e "mysql_password=$DB_PASS_PARAM" \
                -e "mysql_root_password=$DB_ROOT_PASS_PARAM" \
                -e "grafana_admin_password=$GRAFANA_PASS_PARAM"
            '''
          }
        }
      }
    }
  }
  post {
    always {
      sh 'docker image prune -f || true'
      archiveArtifacts artifacts: 'ec2_public_ip.txt', allowEmptyArchive: true
    }
  }
}
