const API_BASE_URL = "http://localhost:5000/api/users";

export const getUserProfile = async (username) => {
  const response = await fetch(
    `${API_BASE_URL}/${encodeURIComponent(username)}`,
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch profile");
  }

  return data;
};

export const getUserRepos = async (username) => {
  const response = await fetch(
    `${API_BASE_URL}/${encodeURIComponent(username)}/repos`,
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch repositories");
  }

  return data;
};

export const getUserLanguages = async (username) => {
  const response = await fetch(
    `${API_BASE_URL}/${encodeURIComponent(username)}/languages`,
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch languages");
  }

  return data;
};
