'use client';
import React, { useEffect, useState, useRef } from 'react';

const ChatPage = () => {
  const [user, setUser] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedContact, setSelectedContact] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactPhone, setNewContactPhone] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ✅ FIXED: Environment variable use karo
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  useEffect(() => {
    // Check if mobile device
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      setShowSidebar(window.innerWidth >= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    const token = localStorage.getItem('chatboard_token');
    const userData = localStorage.getItem('chatboard_user');
    
    if (!token || !userData) {
      window.location.href = '/';
      return;
    }

    const userObj = JSON.parse(userData);
    setUser(userObj);
    loadContacts(token);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    (messagesEndRef.current as any)?.scrollIntoView({ behavior: "smooth" });
  };

  const loadContacts = async (token: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/contacts`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setContacts(data.contacts);
        }
      }
    } catch (error) {
      console.log('Contacts load error:', error);
    }
  };

  const handleAddContact = async (): Promise<void> => {
    if (!newContactPhone.trim()) {
      alert('Please enter phone number');
      return;
    }

    try {
      const token = localStorage.getItem('chatboard_token');
      const response = await fetch(`${API_BASE_URL}/api/contacts/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          phone: newContactPhone.trim()
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setContacts(prev => [...prev, data.contact]);
          setNewContactPhone('');
          setShowAddContact(false);
          alert('✅ Contact added successfully!');
        } else {
          alert('❌ Error: ' + data.error);
        }
      }
    } catch (error) {
      alert('❌ Failed to add contact');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    try {
      const token = localStorage.getItem('chatboard_token');
      const response = await fetch(`${API_BASE_URL}/api/messages/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverId: selectedContact.id,
          text: newMessage.trim()
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const messageWithUser = {
            ...data.message,
            sender: user
          };
          setMessages(prev => [...prev, messageWithUser]);
          setNewMessage('');
        }
      }
    } catch (error) {
      console.log('Send message error:', error);
    }
  };

  const loadMessages = async (contactId: number) => {
    try {
      const token = localStorage.getItem('chatboard_token');
      const response = await fetch(`${API_BASE_URL}/api/messages/${contactId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setMessages(data.messages);
        }
      }
    } catch (error) {
      console.log('Load messages error:', error);
    }
  };

  const handleContactSelect = (contact: any) => {
    setSelectedContact(contact);
    loadMessages(contact.id);
    // On mobile, hide sidebar when contact is selected
    if (isMobile) {
      setShowSidebar(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('chatboard_token');
    localStorage.removeItem('chatboard_user');
    window.location.href = '/';
  };

  const toggleSidebar = () => {
    setShowSidebar(!showSidebar);
  };

  if (!user) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
        color: 'white',
        fontSize: '18px',
        fontWeight: '500'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
          Loading ChatBoard...
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      background: 'white',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      overflow: 'hidden'
    }}>
      {/* Sidebar - Responsive */}
      <div style={{
        width: isMobile ? (showSidebar ? '100%' : '0') : '30%',
        maxWidth: isMobile ? '100%' : '400px',
        minWidth: isMobile ? 'auto' : '300px',
        background: 'linear-gradient(180deg, #dc2626 0%, #b91c1c 100%)',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid #b91c1c',
        transition: 'all 0.3s ease',
        position: isMobile ? 'absolute' : 'relative',
        zIndex: '1000',
        left: isMobile ? (showSidebar ? '0' : '-100%') : '0'
      }}>
        {/* Header */}
        <div style={{
          padding: '16px 20px',
          background: '#dc2626',
          borderBottom: '1px solid #b91c1c',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '70px',
          boxSizing: 'border-box'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            {isMobile && (
              <button 
                onClick={toggleSidebar}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  border: 'none',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  fontSize: '18px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ←
              </button>
            )}
            <div style={{
              background: 'white',
              color: '#dc2626',
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              fontWeight: 'bold',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              💬
            </div>
            <div>
              <div style={{ 
                fontSize: isMobile ? '16px' : '18px', 
                fontWeight: '700',
                letterSpacing: '0.5px'
              }}>
                ChatBoard
              </div>
              <div style={{ 
                fontSize: '12px', 
                color: '#fecaca',
                marginTop: '2px'
              }}>
                ● Online
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setShowAddContact(true)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: 'none',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                fontSize: '18px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.3)'}
              onMouseOut={(e) => (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.2)'}
            >
              +
            </button>
          </div>
        </div>

        {/* Add Contact Modal */}
        {showAddContact && (
          <div style={{
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: '2000',
            padding: '20px'
          }}>
            <div style={{
              background: 'white',
              padding: '28px',
              borderRadius: '16px',
              width: '100%',
              maxWidth: isMobile ? '90%' : '380px',
              color: '#1f2937',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
            }}>
              <h3 style={{ 
                margin: '0 0 8px 0',
                fontSize: '20px',
                fontWeight: '600',
                color: '#1f2937'
              }}>
                Add New Contact
              </h3>
              <p style={{ 
                margin: '0 0 20px 0',
                color: '#6b7280',
                fontSize: '14px',
                lineHeight: '1.4'
              }}>
                Enter the phone number with country code to add to your contacts
              </p>
              <input
                type="text"
                placeholder="+91 9876543210"
                value={newContactPhone}
                onChange={(e) => setNewContactPhone(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '16px',
                  marginBottom: '20px',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.2s ease'
                }}
                onFocus={(e) => (e.target as HTMLElement).style.borderColor = '#dc2626'}
                onBlur={(e) => (e.target as HTMLElement).style.borderColor = '#e5e7eb'}
              />
              <div style={{ 
                display: 'flex', 
                gap: '12px', 
                justifyContent: 'flex-end'
              }}>
                <button 
                  onClick={() => setShowAddContact(false)}
                  style={{
                    padding: '12px 24px',
                    background: '#f3f4f6',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => (e.target as HTMLElement).style.background = '#e5e7eb'}
                  onMouseOut={(e) => (e.target as HTMLElement).style.background = '#f3f4f6'}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddContact}
                  style={{
                    padding: '12px 24px',
                    background: '#dc2626',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => (e.target as HTMLElement).style.background = '#b91c1c'}
                  onMouseOut={(e) => (e.target as HTMLElement).style.background = '#dc2626'}
                >
                  Add Contact
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Contacts List */}
        <div style={{ 
          flex: 1, 
          overflowY: 'auto',
          background: '#dc2626'
        }}>
          <div style={{ 
            padding: '20px 20px 12px',
            background: '#dc2626'
          }}>
            <div style={{ 
              fontSize: '14px', 
              color: '#fecaca',
              fontWeight: '600',
              letterSpacing: '0.5px'
            }}>
              CONTACTS ({contacts.length})
            </div>
          </div>

          {contacts.length === 0 ? (
            <div style={{ 
              padding: '60px 30px', 
              textAlign: 'center',
              color: '#fecaca'
            }}>
              <div style={{ 
                fontSize: '64px', 
                marginBottom: '20px',
                opacity: '0.8'
              }}>
                👥
              </div>
              <p style={{ 
                margin: '0 0 8px 0',
                fontSize: '16px',
                fontWeight: '500'
              }}>
                No contacts yet
              </p>
              <p style={{ 
                margin: '0 0 24px 0',
                fontSize: '14px',
                opacity: '0.8'
              }}>
                Add contacts to start chatting
              </p>
              <button 
                onClick={() => setShowAddContact(true)}
                style={{
                  background: 'white',
                  color: '#dc2626',
                  border: 'none',
                  padding: '14px 28px',
                  borderRadius: '24px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
                onMouseOver={(e) => (e.target as HTMLElement).style.transform = 'translateY(-2px)'}
                onMouseOut={(e) => (e.target as HTMLElement).style.transform = 'translateY(0)'}
              >
                + Add Your First Contact
              </button>
            </div>
          ) : (
            contacts.map(contact => (
              <div 
                key={contact.id}
                onClick={() => handleContactSelect(contact)}
                style={{
                  padding: isMobile ? '20px 16px' : '16px 20px',
                  background: selectedContact?.id === contact.id ? '#b91c1c' : 'transparent',
                  borderBottom: '1px solid rgba(255,255,255,0.1)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseOver={(e) => {
                  if (selectedContact?.id !== contact.id) {
                    (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.1)';
                  }
                }}
                onMouseOut={(e) => {
                  if (selectedContact?.id !== contact.id) {
                    (e.target as HTMLElement).style.background = 'transparent';
                  }
                }}
              >
                <div style={{
                  width: isMobile ? '60px' : '52px',
                  height: isMobile ? '60px' : '52px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  color: '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: isMobile ? '20px' : '18px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                  {contact.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ 
                    fontWeight: '600',
                    fontSize: isMobile ? '18px' : '16px',
                    marginBottom: '4px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {contact.name || 'Unknown User'}
                  </div>
                  <div style={{ 
                    fontSize: isMobile ? '14px' : '13px', 
                    color: '#fecaca',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {contact.phone}
                  </div>
                </div>
                <div style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: contact.isOnline ? '#10b981' : '#6b7280',
                  border: '2px solid #dc2626'
                }} />
              </div>
            ))
          )}
        </div>

        {/* User Profile & Logout */}
        <div style={{
          padding: '16px 20px',
          background: '#b91c1c',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ 
            fontSize: isMobile ? '16px' : '14px', 
            color: '#fecaca',
            fontWeight: '500'
          }}>
            {user.phone}
          </div>
          <button 
            onClick={handleLogout}
            style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              padding: isMobile ? '12px 20px' : '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: isMobile ? '14px' : '13px',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.3)'}
            onMouseOut={(e) => (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.2)'}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Chat Area - Responsive */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        background: '#f0f4f8',
        minWidth: 0,
        position: 'relative'
      }}>
        {/* Mobile Header */}
        {isMobile && !showSidebar && (
          <div style={{
            background: '#dc2626',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            color: 'white'
          }}>
            <button 
              onClick={toggleSidebar}
              style={{
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: 'none',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                fontSize: '18px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ☰
            </button>
            {selectedContact && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '45px',
                  height: '45px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  color: '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '18px'
                }}>
                  {selectedContact.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div style={{ 
                    fontWeight: '600',
                    fontSize: '16px'
                  }}>
                    {selectedContact.name || 'Unknown User'}
                  </div>
                  <div style={{ 
                    fontSize: '12px', 
                    color: '#fecaca'
                  }}>
                    ● Online
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {selectedContact ? (
          <>
            {/* Chat Header */}
            {!isMobile && (
              <div style={{
                background: 'white',
                padding: '16px 24px',
                borderBottom: '1px solid #e5e7eb',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                height: '70px',
                boxSizing: 'border-box'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '20px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}>
                    {selectedContact.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <div style={{ 
                      fontWeight: '600', 
                      color: '#1f2937',
                      fontSize: '17px',
                      marginBottom: '2px'
                    }}>
                      {selectedContact.name || 'Unknown User'}
                    </div>
                    <div style={{ 
                      fontSize: '13px', 
                      color: '#10b981',
                      fontWeight: '500'
                    }}>
                      ● Online
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button style={{ 
                    background: 'none', 
                    border: 'none', 
                    fontSize: '20px', 
                    cursor: 'pointer',
                    color: '#6b7280',
                    padding: '8px',
                    borderRadius: '50%',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => (e.target as HTMLElement).style.background = '#f3f4f6'}
                  onMouseOut={(e) => (e.target as HTMLElement).style.background = 'transparent'}
                  >
                    📞
                  </button>
                  <button style={{ 
                    background: 'none', 
                    border: 'none', 
                    fontSize: '20px', 
                    cursor: 'pointer',
                    color: '#6b7280',
                    padding: '8px',
                    borderRadius: '50%',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => (e.target as HTMLElement).style.background = '#f3f4f6'}
                  onMouseOut={(e) => (e.target as HTMLElement).style.background = 'transparent'}
                  >
                    📹
                  </button>
                </div>
              </div>
            )}

            {/* Messages Area */}
            <div style={{ 
              flex: 1, 
              padding: isMobile ? '16px 12px' : '20px',
              overflowY: 'auto',
              background: 'linear-gradient(180deg, #f8fafc 0%, #f0f4f8 100%)',
              display: 'flex',
              flexDirection: 'column'
            }}>
              {messages.length === 0 ? (
                <div style={{ 
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#6b7280',
                  textAlign: 'center',
                  padding: isMobile ? '20px' : '40px'
                }}>
                  <div style={{ 
                    fontSize: isMobile ? '60px' : '80px', 
                    marginBottom: '20px',
                    opacity: '0.6'
                  }}>
                    💬
                  </div>
                  <p style={{ 
                    margin: '0 0 8px 0',
                    fontSize: isMobile ? '16px' : '18px',
                    fontWeight: '500',
                    color: '#374151'
                  }}>
                    No messages yet
                  </p>
                  <p style={{ 
                    margin: '0',
                    fontSize: isMobile ? '13px' : '14px',
                    opacity: '0.8'
                  }}>
                    Send a message to start the conversation
                  </p>
                </div>
              ) : (
                <>
                  {messages.map(message => (
                    <div
                      key={message.id}
                      style={{
                        display: 'flex',
                        justifyContent: message.sender?.id === user.id ? 'flex-end' : 'flex-start',
                        marginBottom: '16px',
                        padding: '0 8px'
                      }}
                    >
                      <div style={{
                        background: message.sender?.id === user.id 
                          ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' 
                          : 'white',
                        color: message.sender?.id === user.id ? 'white' : '#1f2937',
                        padding: isMobile ? '10px 14px' : '12px 16px',
                        borderRadius: '18px',
                        maxWidth: isMobile ? '85%' : '70%',
                        borderBottomRightRadius: message.sender?.id === user.id ? '4px' : '18px',
                        borderBottomLeftRadius: message.sender?.id === user.id ? '18px' : '4px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        position: 'relative'
                      }}>
                        <div style={{ 
                          fontSize: isMobile ? '14px' : '15px',
                          lineHeight: '1.4',
                          marginBottom: '4px'
                        }}>
                          {message.text}
                        </div>
                        <div style={{
                          fontSize: isMobile ? '10px' : '11px',
                          opacity: '0.8',
                          textAlign: message.sender?.id === user.id ? 'right' : 'left',
                          fontWeight: '500'
                        }}>
                          {new Date(message.timestamp).toLocaleTimeString([], { 
                            hour: '2-digit', minute: '2-digit' 
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Message Input */}
            <div style={{
              background: 'white',
              padding: isMobile ? '12px 16px' : '16px 24px',
              borderTop: '1px solid #e5e7eb',
              boxShadow: '0 -1px 3px rgba(0,0,0,0.1)'
            }}>
              <form onSubmit={handleSendMessage} style={{ 
                display: 'flex', 
                gap: isMobile ? '8px' : '12px',
                alignItems: 'center'
              }}>
                <div style={{ 
                  display: 'flex', 
                  gap: isMobile ? '6px' : '8px',
                  alignItems: 'center'
                }}>
                  <button type="button" style={{
                    background: 'none',
                    border: 'none',
                    fontSize: isMobile ? '18px' : '20px',
                    cursor: 'pointer',
                    color: '#6b7280',
                    padding: '8px',
                    borderRadius: '50%',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => (e.target as HTMLElement).style.background = '#f3f4f6'}
                  onMouseOut={(e) => (e.target as HTMLElement).style.background = 'transparent'}
                  >
                    😊
                  </button>
                  <button type="button" style={{
                    background: 'none',
                    border: 'none',
                    fontSize: isMobile ? '18px' : '20px',
                    cursor: 'pointer',
                    color: '#6b7280',
                    padding: '8px',
                    borderRadius: '50%',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => (e.target as HTMLElement).style.background = '#f3f4f6'}
                  onMouseOut={(e) => (e.target as HTMLElement).style.background = 'transparent'}
                  >
                    📎
                  </button>
                </div>
                
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  style={{
                    flex: 1,
                    padding: isMobile ? '12px 16px' : '14px 20px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '24px',
                    outline: 'none',
                    fontSize: isMobile ? '14px' : '15px',
                    background: '#f8fafc',
                    transition: 'all 0.2s ease'
                  }}
                  onFocus={(e) => {
                    (e.target as HTMLElement).style.background = 'white';
                    (e.target as HTMLElement).style.borderColor = '#dc2626';
                  }}
                  onBlur={(e) => {
                    (e.target as HTMLElement).style.background = '#f8fafc';
                    (e.target as HTMLElement).style.borderColor = '#e5e7eb';
                  }}
                />
                
                <button 
                  type="submit"
                  disabled={!newMessage.trim()}
                  style={{
                    background: newMessage.trim() 
                      ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' 
                      : '#d1d5db',
                    color: 'white',
                    border: 'none',
                    width: isMobile ? '44px' : '48px',
                    height: isMobile ? '44px' : '48px',
                    borderRadius: '50%',
                    cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
                    fontSize: isMobile ? '16px' : '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s ease',
                    boxShadow: newMessage.trim() ? '0 4px 12px rgba(220, 38, 38, 0.3)' : 'none'
                  }}
                  onMouseOver={(e) => {
                    if (newMessage.trim()) {
                      (e.target as HTMLElement).style.transform = 'scale(1.05)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (newMessage.trim()) {
                      (e.target as HTMLElement).style.transform = 'scale(1)';
                    }
                  }}
                >
                  ➤
                </button>
              </form>
            </div>
          </>
        ) : (
          /* Welcome Screen */
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #f8fafc 0%, #f0f4f8 100%)',
            padding: isMobile ? '20px' : '40px'
          }}>
            <div style={{ 
              textAlign: 'center', 
              color: '#6b7280',
              maxWidth: '400px',
              width: '100%'
            }}>
              <div style={{ 
                fontSize: isMobile ? '60px' : '80px', 
                marginBottom: isMobile ? '16px' : '24px',
                opacity: '0.8'
              }}>
                💬
              </div>
              <h2 style={{ 
                color: '#1f2937', 
                marginBottom: isMobile ? '8px' : '12px',
                fontSize: isMobile ? '20px' : '24px',
                fontWeight: '600'
              }}>
                Welcome to ChatBoard
              </h2>
              <p style={{ 
                marginBottom: isMobile ? '6px' : '8px',
                fontSize: isMobile ? '14px' : '16px',
                lineHeight: '1.5'
              }}>
                Select a contact from the sidebar to start messaging
              </p>
              <p style={{ 
                marginBottom: isMobile ? '20px' : '32px',
                fontSize: isMobile ? '12px' : '14px',
                opacity: '0.8'
              }}>
                Secure • Fast • Reliable
              </p>
              {contacts.length === 0 && (
                <button 
                  onClick={() => setShowAddContact(true)}
                  style={{
                    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                    color: 'white',
                    border: 'none',
                    padding: isMobile ? '14px 28px' : '16px 32px',
                    borderRadius: '24px',
                    cursor: 'pointer',
                    fontSize: isMobile ? '14px' : '15px',
                    fontWeight: '600',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)'
                  }}
                  onMouseOver={(e) => (e.target as HTMLElement).style.transform = 'translateY(-2px)'}
                  onMouseOut={(e) => (e.target as HTMLElement).style.transform = 'translateY(0)'}
                >
                  + Add Your First Contact
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;