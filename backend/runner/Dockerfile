# Runs one student program per invocation: compile (if needed), run, return the output.
FROM public.ecr.aws/lambda/nodejs:22
RUN dnf install -y gcc gcc-c++ make java-21-amazon-corretto-devel python3 && dnf clean all
COPY runner.mjs ${LAMBDA_TASK_ROOT}/
CMD ["runner.handler"]
