# 🎨 Pixel War 2026

A real-time collaborative pixel grid application built and deployed using modern DevOps practices on AWS.

## 🌐 Live Links

| Service | URL |
|---|---|
| **Application** | http://pixel-war-alb-1338924005.eu-west-3.elb.amazonaws.com/ |
| **Grafana Monitoring** | http://pixel-war-alb-1338924005.eu-west-3.elb.amazonaws.com:3000/ |
| **ArgoCD GitOps** | http://pixel-war-alb-1338924005.eu-west-3.elb.amazonaws.com:4000/ |

##  Architecture

```
Internet
    │
    ▼
AWS ALB (Application Load Balancer)
    ├── :80  → nginx Ingress → Frontend (React) / Backend (Node.js)
    ├── :3000 → Grafana (Monitoring)
    └── :4000 → ArgoCD (GitOps)
         
AWS Infrastructure (eu-west-3)
    ├── Bastion EC2 (public)
    ├── k3s Master EC2 (private)
    ├── k3s Worker x2 EC2 (private)
    └── Redis EC2 (private)
```

## 🛠️ Tech Stack

### Application
- **Frontend** — React 19 + TypeScript + Vite, real-time pixel grid with SSE
- **Backend** — Node.js + Express, REST API + Server-Sent Events
- **Database** — Redis (dedicated EC2, private subnet)

### Infrastructure
- **Cloud** — AWS (eu-west-3 Paris)
- **IaC** — Terraform (VPC, subnets, EC2, ALB, Security Groups)
- **Configuration** — Ansible (k3s installation, Redis, nginx ingress, monitoring, ArgoCD)
- **Orchestration** — k3s (self-managed Kubernetes)
- **Packaging** — Helm chart

### DevOps
- **Container Registry** — GitLab Container Registry
- **CI/CD** — GitLab CI pipeline
- **GitOps** — ArgoCD (automatic sync from Git)
- **Monitoring** — kube-prometheus-stack (Prometheus + Grafana)

## CI/CD Pipeline

```
git push / git tag
      │
      ▼
   lint          ESLint (frontend + backend)
      │
      ▼
   test          Unit tests
      │
      ▼
   build         npm build (frontend)
      │
      ▼
  security       SAST (Semgrep) + Trivy image scan
      │
      ▼
   docker        Build & push images to GitLab Registry
      │           ├── main  → :latest
      │           └── tag   → :v1.x.x + :latest
      ▼
  release        Auto GitLab Release (on tag only)
      │
      ▼
   deploy        Update values.yaml → ArgoCD detects → deploys to k3s
```

## Repository Structure

```
pixel-war/
├── .gitlab-ci.yml              # CI/CD pipeline
├── terraform/                  # AWS infrastructure
├── ansible/                    # Cluster configuration
│   ├── playbook.yml
│   └── roles/
│       ├── common/
│       ├── k3s-master/
│       ├── k3s-worker/
│       └── redis/
├── Deployment_conf/
│   └── k8s/
│       └── helm/pixel-war/     # Helm chart
│           ├── Chart.yaml
│           ├── values.yaml
│           └── templates/
├── backend/                    # Node.js API
│   ├── Dockerfile
│   └── src/
└── frontend/                   # React app
    ├── Dockerfile
    └── src/
```

## GitOps Flow

```
Developer pushes code
        │
        ▼
GitLab CI builds & pushes Docker image
        │
        ▼
CI updates image tag in values.yaml
        │
        ▼
ArgoCD detects change in Git repo
        │
        ▼
ArgoCD automatically deploys to k3s cluster
```

##  Monitoring

Grafana dashboards available:
- **Kubernetes / Compute Resources** — CPU & memory per pod/namespace
- **Node Exporter / Nodes** — EC2 instances metrics
- **Kubernetes / Networking** — Network traffic per namespace
- **Prometheus / Overview** — Prometheus health

##  Infrastructure Details

| Component | Details |
|---|---|
| Region | eu-west-3 (Paris) |
| k3s version | Latest stable |
| Node type | t3.small (k3s), t3.micro (bastion), t3.small (Redis) |
| Kubernetes nodes | 1 master + 2 workers |
| Helm charts | pixel-war, ingress-nginx, kube-prometheus-stack, argocd |
