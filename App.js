import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Image,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const T = {
  bg: '#FFFFFF',
  card: '#FFFFFF',
  softBg: '#F4F6F5',
  border: '#DBDBDB',
  text: '#111111',
  sub: '#737373',
  primary: '#159B65',
  badgeBg: '#E6F5EE',
  inputBg: '#FAFAFA',
};

const INITIAL_STORIES = [
  { id: '1', name: 'Your Story', bio: 'Pulse Creator | Daily Vlogs' },
  { id: '2', name: 'Pulse App', bio: 'Official Pulse Community' },
  { id: '3', name: 'Amit', bio: 'Vlogs & Reels Creator' },
  { id: '4', name: 'Creator Hub', bio: 'Tips for small creators' },
  { id: '5', name: 'Reels Zone', bio: 'Trending short videos' },
];

const INITIAL_POSTS = [
  {
    id: '1',
    user: 'Pulse App',
    handle: '@pulse.official',
    location: 'India',
    title: 'Welcome to Pulse',
    caption: 'Apna naya social media app ab bina error ke live hai. Share photos, stories aur reels!',
    image: null,
    likes: 4520,
    liked: false,
    saved: false,
    following: true,
    comments: [
      { id: 'c1', user: 'Amit', text: 'Ekdam clean look hai!' },
      { id: 'c2', user: 'Creator Hub', text: 'Bahut badhiya app bana hai.' },
    ],
  },
  {
    id: '2',
    user: 'Amit Desi Vlogs',
    handle: '@amitdesivlogsup36',
    location: 'Coimbatore',
    title: 'Daily Mini Vlog',
    caption: 'Naye Pulse app par mera pehla post! Ekdam Instagram jaisa saaf look.',
    image: null,
    likes: 1280,
    liked: false,
    saved: false,
    following: false,
    comments: [{ id: 'c3', user: 'Pulse App', text: 'Keep creating!' }],
  },
];

const INITIAL_REELS = [
  {
    id: 'r1',
    user: '@pulse.official',
    title: 'Welcome to Pulse Reels',
    caption: 'Next button dabakar agla reel dekhein.',
    audio: 'Pulse Original Audio',
    likes: 15400,
    liked: false,
  },
  {
    id: 'r2',
    user: '@amitdesivlogsup36',
    title: 'Night Shift & Rainy Walk',
    caption: 'Coimbatore ki baarish aur raat ka mini vlog.',
    audio: 'Rainy Lo-Fi Beats',
    likes: 8920,
    liked: false,
  },
  {
    id: 'r3',
    user: '@creatorhub',
    title: '5 Tips for Viral Reels',
    caption: 'Clean lighting, steady shot, aur achhi story!',
    audio: 'Trending Vlog Music',
    likes: 6340,
    liked: false,
  },
];

const INITIAL_MESSAGES = [
  { id: 'm1', user: 'Pulse App', text: 'Welcome to Pulse Chat! Yahan aap doston se baat kar sakte hain.' },
  { id: 'm2', user: 'Creator Hub', text: 'Nayi post aur reels kab aa rahi hai?' },
];export default function App() {
  const [tab, setTab] = useState('Home');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [reelIndex, setReelIndex] = useState(0);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [chatText, setChatText] = useState('');

  // Upload state
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newImage, setNewImage] = useState(null);

  // Modals
  const [storyView, setStoryView] = useState(null);
  const [commentPostId, setCommentPostId] = useState(null);
  const [commentText, setCommentText] = useState('');

  // Supabase se posts load karna
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
          const formatted = data.map((item) => ({
            id: String(item.id),
            user: item.username || 'Pulse App',
            handle: '@pulse.user',
            location: item.location || 'India',
            title: item.title || 'Pulse Post',
            caption: item.caption || '',
            image: item.image_url || null,
            likes: item.likes || 0,
            liked: false,
            saved: false,
            following: false,
            comments: [],
          }));
          setPosts(formatted);
        }
      } catch (err) {
        // Default posts dikhte rahenge
      }
    };
    loadPosts();
  }, []);
  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Needed', 'Gallery se photo chunne ke liye permission dein.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.7,
      });
      if (!res.canceled && res.assets?.length) {
        setNewImage(res.assets[0].uri);
      }
    } catch (e) {
      Alert.alert('Pulse', 'Photo select karne mein dikkat aayi.');
    }
  };

  const addPost = async () => {
    if (!newTitle.trim() && !newCaption.trim() && !newImage) {
      Alert.alert('Pulse', 'Title, caption ya photo mein se kuch dalein.');
      return;
    }
    const postTitle = newTitle.trim() || 'New Post';
    const postCaption = newCaption.trim() || 'Shared on Pulse';
    const item = {
      id: Date.now().toString(),
      user: 'Pulse App',
      handle: '@pulse.official',
      location: 'India',
      title: postTitle,
      caption: postCaption,
      image: newImage,
      likes: 0,
      liked: false,
      saved: false,
      following: false,
      comments: [],
    };
    setPosts([item, ...posts]);
    try {
      await supabase.from('posts').insert([
        {
          username: 'Pulse App',
          title: postTitle,
          caption: postCaption,
          image_url: newImage,
        },
      ]);
    } catch (e) {
      // Offline hone par bhi post dikhegi
    }
    setNewTitle('');
    setNewCaption('');
    setNewImage(null);
    setTab('Home');
  };

  const toggleLike = (id) => {
    setPosts(
      posts.map((p) =>
        p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p
      )
    );
  };

  const toggleSave = (id) => {
    setPosts(posts.map((p) => (p.id === id ? { ...p, saved: !p.saved } : p)));
  };

  const toggleFollow = (id) => {
    setPosts(posts.map((p) => (p.id === id ? { ...p, following: !p.following } : p)));
  };

  const addComment = () => {
    if (!commentText.trim() || !commentPostId) return;
    setPosts(
      posts.map((p) =>
        p.id === commentPostId
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: Date.now().toString(), user: 'You', text: commentText.trim() },
              ],
            }
          : p
      )
    );
    setCommentText('');
  };

  const toggleReelLike = (id) => {
    setReels(
      reels.map((r) =>
        r.id === id ? { ...r, liked: !r.liked, likes: r.liked ? r.likes - 1 : r.likes + 1 } : r
      )
    );
  };

  const sendMessage = () => {
    if (!chatText.trim()) return;
    setMessages([
      ...messages,
      { id: Date.now().toString(), user: 'You', text: chatText.trim() },
    ]);
    setChatText('');
  };

  const startCall = (type) => {
    Alert.alert(
      type === 'video' ? 'Pulse Video Call' : 'Pulse Audio Call',
      type === 'video'
        ? 'Video call feature jald hi connect hoga. Abhi UI button ready hai!'
        : 'Audio call feature jald hi connect hoga. Abhi UI button ready hai!'
    );
  };

  const activePost = posts.find((p) => p.id === commentPostId);
  const currentReel = reels[reelIndex];
  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor: T.bg,
          paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0,
        },
      ]}
    >
      <StatusBar barStyle="dark-content" backgroundColor={T.bg} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: T.border, backgroundColor: T.bg }]}>
        <Text style={[styles.logo, { color: T.primary }]}>Pulse</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => setTab('Upload')} style={styles.headerIconBtn}>
            <Text style={{ color: T.text, fontSize: 22, fontWeight: '600' }}>＋</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => Alert.alert('Notifications', 'Abhi koi nayi notification nahi hai.')}
            style={styles.headerIconBtn}
          >
            <Text style={{ color: T.text, fontSize: 20 }}>♡</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setTab('Chat')} style={styles.headerIconBtn}>
            <Text style={{ fontSize: 18 }}>💬</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* HOME TAB */}
      {tab === 'Home' && (
        <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 20 }}>
          {/* Stories */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={[styles.storyRow, { borderBottomColor: T.border }]}
          >
            {INITIAL_STORIES.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={styles.storyItem}
                onPress={() => setStoryView(s)}
              >
                <View style={[styles.storyRing, { borderColor: T.primary }]}>
                  <View style={[styles.storyCircle, { backgroundColor: T.softBg }]}>
                    <Text style={{ color: T.primary, fontSize: 18, fontWeight: '800' }}>
                      {s.name[0]}
                    </Text>
                  </View>
                </View>
                <Text numberOfLines={1} style={[styles.storyName, { color: T.text }]}>
                  {s.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Feed Posts */}
          {posts.map((p) => (
            <View
              key={p.id}
              style={[styles.card, { backgroundColor: T.card, borderBottomColor: T.border }]}
            >
              <View style={styles.postHeader}>
                <View style={styles.postUserWrap}>
                  <View style={[styles.avatarSmall, { backgroundColor: T.badgeBg }]}>
                    <Text style={{ color: T.primary, fontWeight: '800' }}>{p.user[0]}</Text>
                  </View>
                  <View>
                    <Text style={[styles.postUser, { color: T.text }]}>{p.user}</Text>
                    <Text style={{ color: T.sub, fontSize: 11 }}>{p.location}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => toggleFollow(p.id)}
                  style={[
                    styles.followBtn,
                    {
                      backgroundColor: p.following ? T.softBg : T.primary,
                      borderColor: p.following ? T.border : T.primary,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: p.following ? T.text : '#FFFFFF',
                      fontWeight: '700',
                      fontSize: 11,
                    }}
                  >
                    {p.following ? 'Following' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              </View>

              {p.image ? (
                <Image source={{ uri: p.image }} style={styles.postImg} />
              ) : (
                <View style={[styles.postPlaceholder, { backgroundColor: T.softBg, borderColor: T.border }]}>
                  <Text style={{ color: T.primary, fontSize: 20, fontWeight: '800', marginBottom: 4 }}>
                    {p.title}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: 12, textAlign: 'center', paddingHorizontal: 16 }}>
                    Pulse Feed Post
                  </Text>
                </View>
              )}

              <View style={styles.actionRow}>
                <View style={styles.actionLeft}>
                  <TouchableOpacity onPress={() => toggleLike(p.id)}>
                    <Text style={[styles.actionIcon, { color: p.liked ? '#E53935' : T.text }]}>
                      {p.liked ? '♥' : '♡'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setCommentPostId(p.id)}>
                    <Text style={[styles.actionIcon, { color: T.text }]}>💬</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => Alert.alert('Share', 'Post link share karne ke liye taiyar hai.')}>
                    <Text style={[styles.actionIcon, { color: T.text }]}>↗</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => toggleSave(p.id)}>
                  <Text style={[styles.actionIcon, { color: p.saved ? T.primary : T.text }]}>
                    {p.saved ? '★' : '☆'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.likesText, { color: T.text }]}>
                {p.likes.toLocaleString()} likes
              </Text>
              <Text style={[styles.captionText, { color: T.text }]}>
                <Text style={{ fontWeight: '700' }}>{p.user} </Text>
                {p.caption}
              </Text>
              {p.comments.length > 0 && (
                <TouchableOpacity onPress={() => setCommentPostId(p.id)}>
                  <Text style={{ color: T.sub, fontSize: 12, marginTop: 3, paddingHorizontal: 14 }}>
                    View all {p.comments.length} comments
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </ScrollView>
      )}
      {/* REELS TAB */}
      {tab === 'Reels' && (
        <View style={styles.reelsWrap}>
          <View style={styles.reelStage}>
            <Text style={styles.reelBadge}>PULSE REELS</Text>
            <Text style={styles.reelBigTitle}>{currentReel.title}</Text>
            <Text style={styles.reelSub}>{currentReel.caption}</Text>
          </View>
          <View style={styles.reelOverlay}>
            <View style={{ flex: 1, paddingRight: 16 }}>
              <Text style={styles.reelUser}>{currentReel.user}</Text>
              <Text style={styles.reelTitle}>{currentReel.caption}</Text>
              <TouchableOpacity
                onPress={() => Alert.alert('Reel Audio', `Selected: ${currentReel.audio}`)}
                style={styles.audioPill}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>
                  🎵 {currentReel.audio}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setReelIndex((reelIndex + 1) % reels.length)}
                style={[styles.nextReelBtn, { backgroundColor: T.primary }]}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12 }}>
                  Next Reel →
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.reelActions}>
              <TouchableOpacity
                onPress={() => toggleReelLike(currentReel.id)}
                style={styles.reelActionBtn}
              >
                <Text style={{ color: currentReel.liked ? '#FF5252' : '#FFF', fontSize: 26 }}>
                  {currentReel.liked ? '♥' : '♡'}
                </Text>
                <Text style={{ color: '#FFF', fontSize: 11, marginTop: 2 }}>
                  {currentReel.likes}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => Alert.alert('Comments', 'Reels comments jaldi aa rahe hain.')}
                style={styles.reelActionBtn}
              >
                <Text style={{ color: '#FFF', fontSize: 22 }}>💬</Text>
                <Text style={{ color: '#FFF', fontSize: 11, marginTop: 2 }}>Chat</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => Alert.alert('Share', 'Reel share link ready.')}
                style={styles.reelActionBtn}
              >
                <Text style={{ color: '#FFF', fontSize: 22 }}>↗</Text>
                <Text style={{ color: '#FFF', fontSize: 11, marginTop: 2 }}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* UPLOAD TAB */}
      {tab === 'Upload' && (
        <ScrollView style={styles.body} contentContainerStyle={{ padding: 16 }}>
          <Text style={[styles.sectionTitle, { color: T.text }]}>Nayi Post Share Karein</Text>
          <TextInput
            placeholder="Title likhein..."
            placeholderTextColor={T.sub}
            value={newTitle}
            onChangeText={setNewTitle}
            style={[styles.input, { backgroundColor: T.inputBg, color: T.text, borderColor: T.border }]}
          />
          <TextInput
            placeholder="Caption likhein..."
            placeholderTextColor={T.sub}
            value={newCaption}
            onChangeText={setNewCaption}
            multiline
            style={[
              styles.input,
              { backgroundColor: T.inputBg, color: T.text, borderColor: T.border, height: 90, textAlignVertical: 'top' },
            ]}
          />
          <TouchableOpacity
            onPress={pickImage}
            style={[styles.secondaryBtn, { backgroundColor: T.badgeBg, borderColor: T.primary }]}
          >
            <Text style={{ color: T.primary, fontWeight: '700' }}>
              {newImage ? 'Photo Selected (Change)' : 'Gallery se Photo Chunein'}
            </Text>
          </TouchableOpacity>
          {newImage && <Image source={{ uri: newImage }} style={styles.previewImg} />}
          <TouchableOpacity
            onPress={addPost}
            style={[styles.primaryBtn, { backgroundColor: T.primary }]}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 15 }}>Publish Post</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
      {/* CHAT TAB (Audio & Video Call बटन के साथ) */}
      {tab === 'Chat' && (
        <View style={[styles.body, { padding: 14 }]}>
          <View style={styles.chatTopBar}>
            <Text style={[styles.sectionTitle, { color: T.text, marginBottom: 0 }]}>
              Pulse Direct Chat
            </Text>
            <View style={styles.callBtns}>
              <TouchableOpacity
                onPress={() => startCall('audio')}
                style={[styles.callBtn, { backgroundColor: T.badgeBg, borderColor: T.primary }]}
              >
                <Text style={{ fontSize: 16 }}>📞</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => startCall('video')}
                style={[styles.callBtn, { backgroundColor: T.badgeBg, borderColor: T.primary }]}
              >
                <Text style={{ fontSize: 16 }}>📹</Text>
              </TouchableOpacity>
            </View>
          </View>
          <ScrollView style={{ flex: 1 }}>
            {messages.map((m) => (
              <View
                key={m.id}
                style={[
                  styles.chatCard,
                  {
                    backgroundColor: m.user === 'You' ? T.badgeBg : T.softBg,
                    borderColor: m.user === 'You' ? T.primary : T.border,
                    alignSelf: m.user === 'You' ? 'flex-end' : 'flex-start',
                  },
                ]}
              >
                <Text style={{ color: T.primary, fontWeight: '700', fontSize: 11 }}>{m.user}</Text>
                <Text style={{ color: T.text, fontSize: 14, marginTop: 2 }}>{m.text}</Text>
              </View>
            ))}
          </ScrollView>
          <View style={styles.chatInputRow}>
            <TextInput
              placeholder="Message likhein..."
              placeholderTextColor={T.sub}
              value={chatText}
              onChangeText={setChatText}
              style={[
                styles.input,
                { flex: 1, marginBottom: 0, backgroundColor: T.inputBg, color: T.text, borderColor: T.border },
              ]}
            />
            <TouchableOpacity
              onPress={sendMessage}
              style={[styles.sendBtn, { backgroundColor: T.primary }]}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* PROFILE TAB */}
      {tab === 'Profile' && (
        <ScrollView style={styles.body} contentContainerStyle={{ padding: 16 }}>
          <View style={styles.profileTop}>
            <View style={[styles.profileAvatar, { backgroundColor: T.primary }]}>
              <Text style={{ color: '#FFFFFF', fontSize: 30, fontWeight: '900' }}>P</Text>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: T.text }]}>{posts.length}</Text>
                <Text style={[styles.statLabel, { color: T.sub }]}>Posts</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: T.text }]}>1.4K</Text>
                <Text style={[styles.statLabel, { color: T.sub }]}>Followers</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statNum, { color: T.text }]}>180</Text>
                <Text style={[styles.statLabel, { color: T.sub }]}>Following</Text>
              </View>
            </View>
          </View>
          <Text style={[styles.profileName, { color: T.text }]}>Pulse App</Text>
          <Text style={{ color: T.sub, fontSize: 13, marginBottom: 14 }}>
            Creator Community • Vlogs, Reels & Photos
          </Text>
          <View style={styles.grid}>
            {posts.map((p) => (
              <View
                key={p.id}
                style={[styles.gridItem, { backgroundColor: T.softBg, borderColor: T.border }]}
              >
                {p.image ? (
                  <Image source={{ uri: p.image }} style={styles.gridImg} />
                ) : (
                  <Text
                    numberOfLines={2}
                    style={{ color: T.primary, fontSize: 11, fontWeight: '700', textAlign: 'center', padding: 6 }}
                  >
                    {p.title}
                  </Text>
                )}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      {/* Bottom Navigation */}
      <View style={[styles.nav, { backgroundColor: T.bg, borderTopColor: T.border }]}>
        {[
          { id: 'Home', icon: '🏠' },
          { id: 'Reels', icon: '🎬' },
          { id: 'Upload', icon: '➕' },
          { id: 'Chat', icon: '💬' },
          { id: 'Profile', icon: '👤' },
        ].map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => setTab(item.id)}
            style={styles.navItem}
          >
            <Text style={{ fontSize: 18 }}>{item.icon}</Text>
            <Text
              style={{
                color: tab === item.id ? T.primary : T.sub,
                fontWeight: tab === item.id ? '800' : '600',
                fontSize: 10,
                marginTop: 2,
              }}
            >
              {item.id}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Story Modal */}
      <Modal visible={!!storyView} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.storyModalCard, { backgroundColor: T.card, borderColor: T.primary }]}>
            <View style={[styles.storyModalAvatar, { backgroundColor: T.badgeBg }]}>
              <Text style={{ color: T.primary, fontSize: 34, fontWeight: '900' }}>
                {storyView?.name?.[0] || 'P'}
              </Text>
            </View>
            <Text style={[styles.storyModalName, { color: T.text }]}>{storyView?.name}</Text>
            <Text style={[styles.storyModalBio, { color: T.sub }]}>{storyView?.bio}</Text>
            <TouchableOpacity
              onPress={() => setStoryView(null)}
              style={[styles.primaryBtn, { backgroundColor: T.primary, width: '100%', marginTop: 18 }]}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}>Close Story</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Comment Modal */}
      <Modal visible={!!commentPostId} transparent animationType="slide">
        <View style={styles.commentBackdrop}>
          <View style={[styles.commentSheet, { backgroundColor: T.card, borderTopColor: T.border }]}>
            <View style={styles.commentHeader}>
              <Text style={[styles.sectionTitle, { color: T.text, marginBottom: 0 }]}>Comments</Text>
              <TouchableOpacity onPress={() => setCommentPostId(null)}>
                <Text style={{ color: T.primary, fontWeight: '700', fontSize: 14 }}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 240, marginVertical: 12 }}>
              {activePost?.comments?.length ? (
                activePost.comments.map((c) => (
                  <View
                    key={c.id}
                    style={[styles.commentItem, { backgroundColor: T.softBg, borderColor: T.border }]}
                  >
                    <Text style={{ color: T.primary, fontWeight: '700', fontSize: 12 }}>{c.user}</Text>
                    <Text style={{ color: T.text, fontSize: 14, marginTop: 2 }}>{c.text}</Text>
                  </View>
                ))
              ) : (
                <Text style={{ color: T.sub, textAlign: 'center', paddingVertical: 16 }}>
                  Abhi koi comment nahi hai. Pehla comment karein!
                </Text>
              )}
            </ScrollView>
            <View style={styles.chatInputRow}>
              <TextInput
                placeholder="Comment likhein..."
                placeholderTextColor={T.sub}
                value={commentText}
                onChangeText={setCommentText}
                style={[
                  styles.input,
                  { flex: 1, marginBottom: 0, backgroundColor: T.inputBg, color: T.text, borderColor: T.border },
                ]}
              />
              <TouchableOpacity
                onPress={addComment}
                style={[styles.sendBtn, { backgroundColor: T.primary }]}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  logo: { fontSize: 22, fontWeight: '900', letterSpacing: 0.4 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headerIconBtn: { padding: 4 },
  storyRow: { paddingVertical: 10, paddingLeft: 12, borderBottomWidth: 1 },
  storyItem: { alignItems: 'center', marginRight: 12, width: 62 },
  storyRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyName: { fontSize: 10, marginTop: 3, fontWeight: '600' },
  card: { paddingVertical: 10, borderBottomWidth: 1 },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  postUserWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  postUser: { fontSize: 13, fontWeight: '700' },
  followBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  postImg: { width: '100%', height: 240, resizeMode: 'cover' },
  postPlaceholder: {
    height: 165,
    marginHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 8,
  },
  actionLeft: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  actionIcon: { fontSize: 21, fontWeight: '600' },
  likesText: { fontSize: 13, fontWeight: '700', paddingHorizontal: 14, marginTop: 4 },
  captionText: { fontSize: 13, paddingHorizontal: 14, marginTop: 3, lineHeight: 18 },
  reelsWrap: { flex: 1, backgroundColor: '#111111', justifyContent: 'space-between' },
  reelStage: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  reelBadge: {
    color: '#00E676',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  reelBigTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', textAlign: 'center' },
  reelSub: { color: '#CCCCCC', fontSize: 13, textAlign: 'center', marginTop: 8 },
  reelOverlay: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    padding: 16,
    paddingBottom: 20,
  },
  reelUser: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  reelTitle: { color: '#E0E0E0', fontSize: 13, marginTop: 4, marginBottom: 8 },
  audioPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    marginBottom: 10,
  },
  nextReelBtn: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  reelActions: { alignItems: 'center', gap: 14 },
  reelActionBtn: { alignItems: 'center', padding: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 12,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  previewImg: { width: '100%', height: 220, borderRadius: 12, marginBottom: 12 },
  primaryBtn: { borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  chatTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  callBtns: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  callBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatCard: {
    maxWidth: '80%',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  chatInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 8 },
  sendBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10 },
  profileTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  profileAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  statsRow: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  statBox: { alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 2 },
  profileName: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridItem: {
    width: '31%',
    height: 110,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  gridImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  nav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 8,
    justifyContent: 'space-around',
  },
  navItem: { alignItems: 'center', paddingHorizontal: 10, paddingVertical: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  storyModalCard: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 24,
    alignItems: 'center',
  },
  storyModalAvatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  storyModalName: { fontSize: 20, fontWeight: '800' },
  storyModalBio: { fontSize: 14, textAlign: 'center', marginTop: 6 },
  commentBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  commentSheet: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderTopWidth: 1,
    padding: 16,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  commentItem: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
});

