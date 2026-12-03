
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  MessageSquare,
  Mail,
  CalendarDays,
  Clock,
  CheckCircle2,
  CircleDot,
  Reply,
  Trash2,
  X,
  UserRound,
  Inbox,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

const API = (
  import.meta.env.VITE_API_URL ||
  "https://rentbazar-backend-dev.onrender.com"
).replace(/\/$/, "");

const STATUS_OPTIONS = [
  { value: "all", label: "All Messages" },
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
];

const STATUS_STYLES = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  read: "bg-amber-50 text-amber-700 border-amber-200",
  replied: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const getHeaders = useCallback(() => {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }, []);

  const fetchMessages = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await fetch(`${API}/api/admin/messages`, {
          method: "GET",
          headers: getHeaders(),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load contact messages"
          );
        }

        const receivedMessages = Array.isArray(result.messages)
          ? result.messages
          : [];

        setMessages(receivedMessages);

        setSelectedMessage((current) => {
          if (!current) return null;

          return (
            receivedMessages.find(
              (message) => message._id === current._id
            ) || null
          );
        });
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getHeaders]
  );

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const counts = useMemo(
    () => ({
      all: messages.length,
      new: messages.filter((message) => message.status === "new").length,
      read: messages.filter((message) => message.status === "read").length,
      replied: messages.filter((message) => message.status === "replied").length,
    }),
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return messages.filter((message) => {
      const matchesStatus =
        activeFilter === "all" || message.status === activeFilter;

      const matchesSearch =
        !normalizedSearch ||
        [
          message.name,
          message.email,
          message.subject,
          message.message,
        ].some((value) =>
          String(value || "").toLowerCase().includes(normalizedSearch)
        );

      return matchesStatus && matchesSearch;
    });
  }, [messages, activeFilter, search]);

  const updateStatus = async (messageId, status) => {
    setUpdatingId(messageId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `${API}/api/admin/messages/${messageId}/status`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update message status");
      }

      const updatedMessage = result.data;

      setMessages((previous) =>
        previous.map((message) =>
          message._id === messageId
            ? updatedMessage
            : message
        )
      );

      setSelectedMessage((previous) =>
        previous?._id === messageId ? updatedMessage : previous
      );

      setNotice("Message status updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update message");
    } finally {
      setUpdatingId("");
    }
  };

  const deleteMessage = async (messageId) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this contact message?"
    );

    if (!confirmed) return;

    setDeletingId(messageId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `${API}/api/admin/messages/${messageId}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete message");
      }

      setMessages((previous) =>
        previous.filter((message) => message._id !== messageId)
      );

      setSelectedMessage((previous) =>
        previous?._id === messageId ? null : previous
      );

      setNotice("Contact message deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete message");
    } finally {
      setDeletingId("");
    }
  };

  const openMessage = async (message) => {
    setSelectedMessage(message);
    setNotice("");
    setError("");

    if (message.status === "new") {
      await updateStatus(message._id, "read");
    }
  };

  const closeDetails = () => {
    setSelectedMessage(null);
  };

  const handleReply = (message) => {
    const subject = `Re: ${message.subject || "Contact Inquiry"}`;
    const body = `Hello ${message.name || ""},\n\nThank you for contacting RentBazar.\n\n`;

    const mailto = `mailto:${message.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <MessageSquare size={17} />
              Customer Communication
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Contact Messages
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage and respond to messages received through your website.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchMessages(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Messages
          </button>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {notice && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} />
            {notice}
            <button
              type="button"
              onClick={() => setNotice("")}
              className="ml-auto text-emerald-700 hover:text-emerald-900"
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            title="Total Messages"
            value={counts.all}
            icon={Inbox}
            color="indigo"
          />
          <StatCard
            title="New Messages"
            value={counts.new}
            icon={CircleDot}
            color="blue"
          />
          <StatCard
            title="Read Messages"
            value={counts.read}
            icon={Mail}
            color="amber"
          />
          <StatCard
            title="Replied"
            value={counts.replied}
            icon={CheckCircle2}
            color="emerald"
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setActiveFilter(option.value)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                      activeFilter === option.value
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {option.label}
                    <span className="ml-2 text-xs opacity-80">
                      {counts[option.value]}
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, email or subject..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3">
              <RefreshCw size={28} className="animate-spin text-indigo-600" />
              <p className="text-sm text-slate-500">
                Loading contact messages...
              </p>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="flex min-h-80 flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Inbox size={30} />
              </div>

              <h3 className="text-lg font-semibold text-slate-800">
                {messages.length === 0
                  ? "No messages received yet"
                  : "No matching messages"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {messages.length === 0
                  ? "Messages submitted through your Contact Us page will appear here."
                  : "Try changing your search or selecting another status filter."}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Sender</th>
                      <th className="px-6 py-4 font-semibold">Subject</th>
                      <th className="px-6 py-4 font-semibold">Received</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredMessages.map((message) => (
                      <tr
                        key={message._id}
                        className={`transition hover:bg-slate-50 ${
                          message.status === "new" ? "bg-indigo-50/30" : ""
                        }`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                              {getInitials(message.name)}
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-44 truncate text-sm font-semibold text-slate-800">
                                {message.name}
                              </p>
                              <p className="max-w-48 truncate text-xs text-slate-500">
                                {message.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="max-w-64 px-6 py-4">
                          <p className="truncate text-sm font-medium text-slate-800">
                            {message.subject}
                          </p>
                          <p className="mt-1 max-w-60 truncate text-xs text-slate-500">
                            {message.message}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4">
                          <p className="text-sm text-slate-700">
                            {formatDate(message.createdAt)}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {formatTime(message.createdAt)}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <StatusBadge status={message.status} />
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openMessage(message)}
                              className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                            >
                              View
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteMessage(message._id)}
                              disabled={deletingId === message._id}
                              aria-label="Delete message"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                              {deletingId === message._id ? (
                                <RefreshCw size={17} className="animate-spin" />
                              ) : (
                                <Trash2 size={17} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-slate-100 md:hidden">
                {filteredMessages.map((message) => (
                  <div key={message._id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                          {getInitials(message.name)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {message.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {message.email}
                          </p>
                        </div>
                      </div>

                      <StatusBadge status={message.status} />
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-slate-800">
                      {message.subject}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {message.message}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-slate-400">
                        {formatDate(message.createdAt)}
                      </span>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openMessage(message)}
                          className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700"
                        >
                          View Message
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteMessage(message._id)}
                          disabled={deletingId === message._id}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          aria-label="Delete message"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 px-5 py-4">
                <p className="text-xs text-slate-500">
                  Showing {filteredMessages.length} of {messages.length} messages
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {selectedMessage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-detail-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
              <div>
                <h2
                  id="message-detail-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Message Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Contact Us Submission
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                aria-label="Close message details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">
                    {getInitials(selectedMessage.name)}
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">
                      {selectedMessage.name}
                    </h3>
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="break-all text-sm text-indigo-600 hover:underline"
                    >
                      {selectedMessage.email}
                    </a>
                  </div>
                </div>

                <StatusBadge status={selectedMessage.status} />
              </div>

              <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <CalendarDays size={17} className="shrink-0 text-slate-400" />
                  <span>{formatDate(selectedMessage.createdAt)}</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock size={17} className="shrink-0 text-slate-400" />
                  <span>{formatTime(selectedMessage.createdAt)}</span>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Subject
                </p>
                <h3 className="text-base font-semibold text-slate-900">
                  {selectedMessage.subject}
                </h3>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Message
                </p>

                <div className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
                  {selectedMessage.message}
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Update Message Status
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {["new", "read", "replied"].map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={
                        selectedMessage.status === status ||
                        updatingId === selectedMessage._id
                      }
                      onClick={() =>
                        updateStatus(selectedMessage._id, status)
                      }
                      className={`rounded-xl border px-2 py-3 text-xs font-semibold capitalize transition sm:text-sm ${
                        selectedMessage.status === status
                          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50"
                      } disabled:cursor-not-allowed disabled:opacity-70`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={() => deleteMessage(selectedMessage._id)}
                  disabled={deletingId === selectedMessage._id}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={17} />
                  Delete Message
                </button>

                <button
                  type="button"
                  onClick={() => handleReply(selectedMessage)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  <Reply size={17} />
                  Reply via Email
                  <ExternalLink size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const normalizedStatus = STATUS_STYLES[status]
    ? status
    : "new";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
        STATUS_STYLES[normalizedStatus]
      }`}
    >
      {normalizedStatus === "new" && <CircleDot size={12} />}
      {normalizedStatus === "read" && <Mail size={12} />}
      {normalizedStatus === "replied" && <CheckCircle2 size={12} />}
      {normalizedStatus}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const colorStyles = {
    indigo: "bg-indigo-50 text-indigo-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-500 sm:text-sm">
          {title}
        </p>

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            colorStyles[color]
          }`}
        >
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
        {value}
      </p>
    </div>
  );
}
