// Link Wizard Page
// Wizard for linking ad accounts (Google Ads, Meta, etc.)

import React, { useState } from 'react';
import { PUBLISHERS } from './types';
import OAuthDialog from './OAuthDialog';
import PublisherIcon from './PublisherIcon';
import './App.css';

export const LinkWizardPage = () => {
  const [selectedPublisher, setSelectedPublisher] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handlePublisherClick = (publisher) => {
    setSelectedPublisher(publisher);
    setIsDialogOpen(true);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="app">
        <div className="container">
          <header className="header">
            <h1>Linking Wizard Service</h1>
            <p>Connect your OAuth accounts</p>
          </header>

          <div className="publishers-grid">
            {PUBLISHERS.map((publisher) => (
              <div
                key={publisher.id}
                className="publisher-card"
                onClick={() => handlePublisherClick(publisher)}
                style={{ borderColor: publisher.color }}
              >
                <div className="publisher-icon">
                  <PublisherIcon publisher={publisher.id} size={64} color={publisher.color} />
                </div>
                <h3>{publisher.name}</h3>
                <p>Click to configure OAuth</p>
              </div>
            ))}
          </div>

          {selectedPublisher && (
            <OAuthDialog
              publisher={selectedPublisher}
              isOpen={isDialogOpen}
              onClose={() => {
                setIsDialogOpen(false);
                setSelectedPublisher(null);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

