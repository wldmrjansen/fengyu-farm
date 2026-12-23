# 抖音云部署用 Dockerfile（风语农场后端）
# 原 Dockerfile 基于 node:22-alpine（Docker Hub）。抖音云文档提示：2024 年 6 月起中国大陆无法访问 Docker Hub，
# Git 部署构建时直接引用 Docker Hub 镜像会失败。这里改用 AWS 公共镜像库的同版本 Node 22（NestJS 11 需要 Node >= 20；
# 抖音云提供的国内基础镜像 Node 最高为 18，不满足要求）。
FROM public.ecr.aws/docker/library/node:22-alpine

WORKDIR /opt/application/

COPY package.json ./

RUN npm install --omit=dev --registry=https://registry.npmmirror.com || \
    npm install --omit=dev --registry=https://registry.npmjs.org

COPY . .

# 抖音云通过 /opt/application/run.sh 启动服务，脚本必须有可执行权限
RUN chmod a+x /opt/application/run.sh

# 抖音云要求服务监听 8000 端口（run.sh 中设置 NJS_SERVER_PORT=8000）
EXPOSE 8000

CMD ["/opt/application/run.sh"]
