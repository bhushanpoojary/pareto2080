import type { Checklist } from "@/domain/types";

export const checklists: readonly Checklist[] = [
  {
    id: "linux-essentials",
    slug: "linux-essentials-checklist",
    title: "Linux Essentials Checklist",
    summary:
      "A self-assessment of the practical Linux skills that matter most. Tick what you can already do, and use the gaps to decide what to practise next.",
    technologyId: "linux",
    groups: [
      {
        title: "Orientation",
        items: [
          "I can explain the difference between the kernel, a distribution, a shell and a program.",
          "I can identify the operating system, kernel and account of the machine I am using.",
          "I know that Ubuntu and Debian typically use APT, while RHEL-family distributions use DNF.",
        ],
      },
      {
        title: "Files and navigation",
        items: [
          "I can tell an absolute path from a relative path and move around the directory tree.",
          "I can recognise the important locations in the filesystem.",
          "I can inspect, search and compare files with a handful of core commands.",
        ],
      },
      {
        title: "Users and permissions",
        items: [
          "I can read a permission string and set a file to mode 600.",
          "I can explain why making everything world-writable is not a fix.",
          "I understand that applications often run as service accounts, not as me.",
        ],
      },
      {
        title: "Processes and networking",
        items: [
          "I can list running processes and find one by name or PID.",
          "I can stop a process that I own, and only a process that I own.",
          "I can identify which process is listening on a port.",
          "I can distinguish a service that is listening from one that responds correctly.",
        ],
      },
      {
        title: "Packages",
        items: [
          "I can inspect what is installed and where a package came from.",
          "I prefer a configured package repository over running an unknown setup script.",
        ],
      },
      {
        title: "Text processing and scripting",
        items: [
          "I can extract matching lines from a log file.",
          "I can connect commands with pipes and redirect output and errors to files.",
          "I can write a Bash script that rejects invalid input and returns a meaningful exit status.",
          "I check a script's syntax before running it.",
        ],
      },
      {
        title: "Troubleshooting",
        items: [
          "I start from evidence (logs, process state, listening ports) before making changes.",
          "I change one thing at a time and verify the result.",
          "I can package selected, non-sensitive output as evidence for another person.",
        ],
      },
    ],
  },
  {
    id: "ready-for-docker",
    slug: "ready-for-docker-checklist",
    title: "Ready for Docker? Linux Readiness Checklist",
    summary:
      "Containers reuse everyday Linux skills. Confirm you can do these before starting Docker; if you can tick every box, you are ready to move on.",
    technologyId: "docker",
    groups: [
      {
        title: "Linux skills Docker builds on",
        items: [
          "I can use a shell comfortably.",
          "I can navigate files and directories.",
          "I can inspect a running process.",
          "I can interpret file permissions.",
          "I understand local ports and what it means for a service to listen on one.",
          "I can write a basic Bash script.",
        ],
      },
      {
        title: "Helpful extras (not required to master first)",
        items: [
          "I can use git status, git diff and git log --oneline in an approved repository.",
          "I can read a small JSON document and its YAML equivalent.",
          "I use spaces, not tabs, for YAML indentation.",
        ],
      },
    ],
  },
];
