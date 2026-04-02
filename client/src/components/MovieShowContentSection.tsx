import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface MovieShowContentSectionProps {
  title: string;
  overview: string;
  source: string;
  movieId: string | number;
  language?: string;
}

export default function MovieShowContentSection({ title, overview, source, movieId, language = "en" }: MovieShowContentSectionProps) {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editedTitle, setEditedTitle] = useState(title);
  const [editedDescription, setEditedDescription] = useState(overview || "");
  const [editedLanguage, setEditedLanguage] = useState(language);

  async function handleUpdate() {
    const trimmedTitle = editedTitle.trim();
    if (!trimmedTitle) {
      alert("Title is required.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(`http://localhost:3000/api/movies/${movieId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: trimmedTitle,
          description: editedDescription.trim(),
          language: editedLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update movie");
      }

      setIsEditing(false);
      navigate(0);
    } catch (err) {
      console.error("Error updating movie:", err);
      alert("An error occurred while trying to update the movie. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this movie?")) {
      return;
    }

    fetch(`http://localhost:3000/api/movies/${movieId}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to delete movie");
        }
        navigate("/movies");
      })
      .catch((err) => {
        console.error("Error deleting movie:", err);
        alert("An error occurred while trying to delete the movie. Please try again.");
      });
  }

  return (
    <div className="movie-content-section">
      {isEditing ? (
        <div className="movie-descriptions">
          <div className="description-block">
            <h3>Edit Movie</h3>
            <input className="edit-input" type="text" value={editedTitle} onChange={(e) => setEditedTitle(e.target.value)} placeholder="Title" />
            <textarea className="edit-textarea" value={editedDescription} onChange={(e) => setEditedDescription(e.target.value)} rows={4} placeholder="Description" />
            <select className="edit-select" value={editedLanguage} onChange={(e) => setEditedLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="nl">Dutch</option>
            </select>
          </div>
        </div>
      ) : (
        <>
          <h1 className="movie-name">{editedTitle}</h1>

          {editedDescription && (
            <div className="movie-descriptions">
              <div className="description-block">
                <h3>Description</h3>
                <p>{editedDescription}</p>
              </div>
            </div>
          )}
        </>
      )}
      {!isEditing && (
        <div className="video-section">
          <h3>Watch Now</h3>
          <div className="movie-video">
            <video controls>
              <source src={encodeURI(source)} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}

      <div className="actions">
        {isEditing ? (
          <>
            <button className="btn" onClick={handleUpdate} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button className="btn btn-secondary" onClick={() => setIsEditing(false)} disabled={isSaving}>
              Cancel
            </button>
          </>
        ) : (
          <button className="btn" onClick={() => setIsEditing(true)}>
            Edit
          </button>
        )}
        <button className="btn btn-delete" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}
