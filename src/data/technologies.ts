import type { Technology } from "@/domain/types";

/**
 * Technology prerequisite graph. Add a subject by appending an entry; the graph validator
 * (see `PrerequisiteGraph.from`) rejects unknown ids and circular dependencies at build time.
 * Only technologies with a Pareto2080 book or planned book belong here.
 */
export const technologies: readonly Technology[] = [
  {
    id: "linux",
    name: "Linux",
    category: "foundations",
    summary:
      "The operating-system foundation behind servers, containers and cloud platforms: shell, files, permissions, processes, networking and automation.",
    prerequisites: [],
    aliases: ["bash", "shell", "command line", "ubuntu", "debian", "rhel", "unix", "terminal"],
  },
  {
    id: "docker",
    name: "Docker",
    category: "containers",
    summary:
      "Package applications into container images and run them consistently, with volumes and networking.",
    prerequisites: ["linux"],
    aliases: ["containers", "container", "images", "compose", "dockerfile"],
  },
  {
    id: "kubernetes",
    name: "Kubernetes",
    category: "orchestration",
    summary:
      "Schedule, connect and configure container workloads across a cluster with declarative orchestration.",
    prerequisites: ["docker"],
    aliases: ["k8s", "kube", "kubectl", "orchestration", "cluster", "pods"],
  },
  {
    id: "openshift",
    name: "OpenShift",
    category: "platform",
    summary:
      "Kubernetes-based enterprise platform workflows and controls for building, deploying and operating applications.",
    prerequisites: ["kubernetes"],
    aliases: ["ocp", "red hat openshift", "okd", "paas"],
  },
];
