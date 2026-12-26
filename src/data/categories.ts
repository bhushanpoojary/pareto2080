import type { Category } from "@/domain/types";

/**
 * Categories group books by domain. Only add a category when its first book is ready: a category without
 * books is hidden everywhere, so unused entries are harmless but should not be listed here speculatively.
 */
export const categories: readonly Category[] = [
  {
    id: "devops-cloud-native",
    name: "DevOps & Cloud Native",
    summary: "Linux, Docker, Kubernetes and OpenShift: the foundations of building, running and operating modern applications.",
    description: [
      "These four books form one learning journey. Linux gives you the shell, files, processes and networking that everything else relies on. Docker packages an application into an image and runs it as a container. Kubernetes declares and reconciles workloads across a cluster, and OpenShift adds the platform controls an enterprise team works within.",
      "Each book is concise, hands-on and ends with a capstone project around a fictional payments application, so the ideas carry from one book to the next.",
    ],
    levelLabel: "Beginner to advanced",
    pathTargetId: "openshift",
  },
];
