#!/bin/bash

echo "===================================="
echo "Teste Backend T3 - H&W Publishing"
echo "===================================="
echo ""

echo "Iniciando todos os serviços com Docker Compose..."
echo ""

docker-compose up --build

echo ""
echo "Serviços iniciados!"
echo ""
echo "Acesse:"
echo "  - Frontend: http://localhost:3000"
echo "  - Backend API: http://localhost:3001"
echo "  - Python Service: http://localhost:5000"
echo ""



