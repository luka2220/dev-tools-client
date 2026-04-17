import { createLazyFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

interface RepoEntry {
  name: string;
  branches: string[];
}

export const Route = createLazyFileRoute("/daily-diff")({
  component: DailyDiff,
});

function DailyDiff() {
  const [activeTab, setActiveTab] = useState<"commits" | "settings">(
    "commits",
  );

  return (
    <div className="page">
      <h1 className="page-title">Daily Diff</h1>

      <div className="tabs">
        <button
          className={`tab ${activeTab === "commits" ? "tab--active" : ""}`}
          onClick={() => setActiveTab("commits")}
        >
          Daily Commits
        </button>
        <button
          className={`tab ${activeTab === "settings" ? "tab--active" : ""}`}
          onClick={() => setActiveTab("settings")}
        >
          Github Settings
        </button>
      </div>

      <div className="tab-content">
        {activeTab === "commits" ? <CommitsTab /> : <SettingsTab />}
      </div>
    </div>
  );
}

function CommitsTab() {
  const { data, isLoading, error } = useQuery<RepoEntry[]>({
    queryKey: ["daily-diff-repos"],
    queryFn: () => api("/api/v1/daily-diff/repo"),
  });

  if (isLoading) {
    return <div className="loading">Loading repositories...</div>;
  }

  if (error) {
    return (
      <div className="error-message">
        Failed to load repositories: {error.message}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="empty-state">
        No repositories found. Add repos in Github Settings.
      </div>
    );
  }

  return (
    <div className="repo-list">
      {data.map((repo) => (
        <div key={repo.name} className="repo-card">
          <div className="repo-card-header">
            <svg
              className="repo-icon"
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="M7 5a2 2 0 114 0 2 2 0 01-4 0zm2 4a4 4 0 00-4 4v1h8v-1a4 4 0 00-4-4z"
                fill="currentColor"
                opacity="0"
              />
              <path
                d="M3 5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M7 8h6M7 11h4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <h3 className="repo-name">{repo.name}</h3>
          </div>
          <div className="branch-list">
            {repo.branches.map((branch) => (
              <span key={branch} className="branch-tag">
                {branch}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function SettingsTab() {
  const queryClient = useQueryClient();
  const [repoName, setRepoName] = useState("");
  const [branches, setBranches] = useState("");
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const { data, isLoading, error } = useQuery<RepoEntry[]>({
    queryKey: ["daily-diff-repos"],
    queryFn: () => api("/api/v1/daily-diff/repo"),
  });

  const mutation = useMutation({
    mutationFn: (payload: RepoEntry) =>
      api("/api/v1/authentication/repo", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daily-diff-repos"] });
      setRepoName("");
      setBranches("");
      setFormError("");
      setSuccessMsg("Repository subscription updated");
      setTimeout(() => setSuccessMsg(""), 3000);
    },
    onError: (err: Error) => {
      setFormError(err.message || "Failed to update repository");
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    const name = repoName.trim();
    if (!name) {
      setFormError("Repository name is required");
      return;
    }

    const branchList = branches
      .split(",")
      .map((b) => b.trim())
      .filter(Boolean);

    if (branchList.length === 0) {
      setFormError("At least one branch is required");
      return;
    }

    mutation.mutate({ name, branches: branchList });
  }

  return (
    <div className="settings-layout">
      <section className="settings-section">
        <h2 className="section-title">Subscribed Repositories</h2>

        {isLoading && <div className="loading">Loading...</div>}

        {error && (
          <div className="error-message">
            Failed to load repositories: {error.message}
          </div>
        )}

        {data && data.length === 0 && (
          <div className="empty-state">No repositories subscribed yet.</div>
        )}

        {data && data.length > 0 && (
          <div className="settings-repo-list">
            {data.map((repo) => (
              <div key={repo.name} className="settings-repo-row">
                <span className="settings-repo-name">{repo.name}</span>
                <div className="branch-list">
                  {repo.branches.map((branch) => (
                    <span key={branch} className="branch-tag branch-tag--sm">
                      {branch}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="settings-section">
        <h2 className="section-title">Add / Update Repository</h2>
        <form className="settings-form" onSubmit={handleSubmit}>
          {formError && <div className="form-error">{formError}</div>}
          {successMsg && <div className="form-success">{successMsg}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="repo-name">
              Repository name
            </label>
            <input
              id="repo-name"
              className="form-input"
              type="text"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              placeholder="e.g. my-repo"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="branches">
              Branches
            </label>
            <input
              id="branches"
              className="form-input"
              type="text"
              value={branches}
              onChange={(e) => setBranches(e.target.value)}
              placeholder="main, dev, feature-branch"
            />
            <span className="form-hint">Comma-separated branch names</span>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Saving..." : "Save"}
          </button>
        </form>
      </section>
    </div>
  );
}