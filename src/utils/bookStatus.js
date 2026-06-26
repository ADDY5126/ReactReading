export function getStatusLabel(status) {
  if (status === "reading") {
    return "Currently reading";
  }

  if (status === "finished") {
    return "Finished";
  }

  return "Want to read";
}

