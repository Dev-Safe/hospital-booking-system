pipeline {
  agent any

  environment {
    DOCKERHUB_CREDS = credentials('dockerhub-credentials')
    REGISTRY = "docker.io/YOUR_DOCKERHUB_USER"
    BACKEND_IMAGE = "${REGISTRY}/hospital-booking-backend"
    FRONTEND_IMAGE = "${REGISTRY}/hospital-booking-frontend"
    KUBECONFIG_CRED = credentials('kubeconfig')
  }

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install Dependencies') {
      parallel {
        stage('Backend deps') {
          steps { dir('backend') { sh 'npm ci' } }
        }
        stage('Frontend deps') {
          steps { dir('frontend') { sh 'npm ci' } }
        }
      }
    }

    stage('Lint') {
      steps { dir('backend') { sh 'npm run lint || true' } }
    }

    stage('Unit & Integration Tests') {
      steps {
        dir('backend') {
          sh 'npm test'
        }
      }
      post {
        always {
          junit allowEmptyResults: true, testResults: 'backend/coverage/junit.xml'
          publishHTML(target: [
            reportDir: 'backend/coverage/lcov-report',
            reportFiles: 'index.html',
            reportName: 'Backend Coverage Report'
          ])
        }
      }
    }

    stage('Build Docker Images') {
      steps {
        sh "docker build -t ${BACKEND_IMAGE}:${BUILD_NUMBER} -t ${BACKEND_IMAGE}:latest ./backend"
        sh "docker build -t ${FRONTEND_IMAGE}:${BUILD_NUMBER} -t ${FRONTEND_IMAGE}:latest ./frontend"
      }
    }

    stage('Push Docker Images') {
      steps {
        sh 'echo $DOCKERHUB_CREDS_PSW | docker login -u $DOCKERHUB_CREDS_USR --password-stdin'
        sh "docker push ${BACKEND_IMAGE}:${BUILD_NUMBER}"
        sh "docker push ${BACKEND_IMAGE}:latest"
        sh "docker push ${FRONTEND_IMAGE}:${BUILD_NUMBER}"
        sh "docker push ${FRONTEND_IMAGE}:latest"
      }
    }

    stage('Deploy to Kubernetes') {
      steps {
        sh """
          export KUBECONFIG=${KUBECONFIG_CRED}
          sed -i "s#REGISTRY/hospital-booking-backend:latest#${BACKEND_IMAGE}:${BUILD_NUMBER}#g" k8s/03-backend.yaml
          sed -i "s#REGISTRY/hospital-booking-frontend:latest#${FRONTEND_IMAGE}:${BUILD_NUMBER}#g" k8s/04-frontend-ingress.yaml
          kubectl apply -f k8s/00-namespace.yaml
          kubectl apply -f k8s/01-configmap-secret.yaml
          kubectl apply -f k8s/02-postgres.yaml
          kubectl apply -f k8s/03-backend.yaml
          kubectl apply -f k8s/04-frontend-ingress.yaml
          kubectl rollout status deployment/backend -n hospital-booking --timeout=120s
          kubectl rollout status deployment/frontend -n hospital-booking --timeout=120s
        """
      }
    }
  }

  post {
    success {
      echo 'Pipeline completed successfully — Smart Hospital Booking System deployed.'
    }
    failure {
      echo 'Pipeline failed — check console output above.'
    }
  }
}
