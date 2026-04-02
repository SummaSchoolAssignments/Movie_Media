import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import UploadLoadingOverlay from '../components/UploadLoadingOverlay';
import '../styles/upload.css';

export default function Upload() {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUploading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        navigate('/movies');
      } else {
        console.error('Error uploading:', response);
        alert('Upload failed. Please try again.');
      }
    } catch (err) {
      console.error('Error uploading:', err);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <Navbar />

      <UploadLoadingOverlay isVisible={uploading} />

      <main className="upload-page">
        <div className="container">
          <header className="page-header">
            <h1>Upload Media</h1>
            <p>Add a movies to your library.</p>
          </header>

          <form className="upload-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field form-field-full">
                <label htmlFor="title">Title</label>
                <input 
                  id="title" 
                  name="title" 
                  type="text" 
                  placeholder="Enter title" 
                  required 
                />
              </div>

              <div className="form-field form-field-full">
                <label htmlFor="description">Description</label>
                <textarea 
                  id="description" 
                  name="description" 
                  rows={4} 
                  placeholder="Write a short description"
                />
              </div>

              <div className="form-field">
                <label htmlFor="media_file">Upload File</label>
                <input 
                  id="media_file" 
                  name="media_file" 
                  type="file" 
                  accept="video/*" 
                />
                <p className="helper-text">Uploaded files are saved to /public/videos.</p>
              </div>

              <div className="form-field">
                <label htmlFor="language">Language</label>
                <select id="language" name="language" required>
                  <option value="en">English</option>
                  <option value="nl">Dutch</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn" disabled={uploading}>
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => navigate('/')}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </>
  );
}
