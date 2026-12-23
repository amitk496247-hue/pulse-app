import React, { useState } from 'react';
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
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const LIGHT = {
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

const DARK = {
  bg: '#000000',
  card: '#0D1110',
  softBg: '#161C1A',
  border: '#262B29',
  text: '#FFFFFF',
  sub: '#A0B0AA',
  primary: '#00E676',
  badgeBg: '#123326',
  inputBg: '#141918',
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
    caption: 'Apna naya Instagram-style social media app ab bina error ke live hai. Share photos, stories aur reels!',
    image: null,
    likes: 4520,
    liked: false,
    saved: false,
    following: true,
    comments: [
      { id: 'c1', user: 'Amit', text: 'Ekdam clean Instagram jaisa look hai!' },
      { id: 'c2', user: 'Creator Hub', text: 'Bahut badhiya app bana hai.' },
    ],
  },
  {
    id: '2',
    user: 'Amit Desi Vlogs',
    handle: '@amitdesivlogsup36',
    location: 'Coimbatore',
    title: 'Daily Mini Vlog',
    caption: 'Naye Pulse app par mera pehla post! Light aur Dark dono mode mast chal rahe hain.',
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
    caption: 'Swipe ya Next button dabakar agla reel dekhein.',
    likes: 15400,
    liked: false,
  },
  {
    id: 'r2',
    user: '@amitdesivlogsup36',
    title: 'Night Shift & Rainy Walk',
    caption: 'Coimbatore ki baarish aur raat ka mini vlog.',
    likes: 8920,
    liked: false,
  },
  {
    id: 'r3',
    user: '@creatorhub',
    title: '5 Tips for Viral Reels',
    caption: 'Clean lighting, steady shot, aur achhi story!',
    likes: 6340,
    liked: false,
  },
];

const INITIAL_MESSAGES = [
  { id: 'm1', user: 'Pulse App', text: 'Welcome to Pulse Chat! Yahan aap doston se baat kar sakte hain.' },
  { id: 'm2', user: 'Creator Hub', text: 'Nayi post aur reels kab aa rahi hai?' },
];

export default function App() {
  const [dark, setDark] = useState(true);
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

  const T = dark ? DARK : LIGHT;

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

  const addPost = () => {
    if (!newTitle.trim() && !newCaption.trim() && !newImage) {
      Alert.alert('Pulse', 'Title, caption ya photo mein se kuch dalein.');
      return;
    }
    const item = {
      id: Date.now().toString(),
      user: 'Pulse App',
      handle: '@pulse.official',
      location: 'India',
      title: newTitle.trim() || 'New Post',
      caption: newCaption.trim() || 'Shared on Pulse',
      image: newImage,
      likes: 0,
      liked: false,
      saved: false,
      following: false,
      comments: [],
    };
    setPosts([item, ...posts]);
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

  const activePost = posts.find((p) => p.id === commentPostId);
  const currentReel = reels[reelIndex];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: T.bg }]}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} backgroundColor={T.bg} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: T.border, backgroundColor: T.bg }]}>
        <Text style={[styles.logo, { color: T.primary }]}>Pulse</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => setTab('Upload')}
            style={[styles.iconPill, { backgroundColor: T.badgeBg }]}
          >
            <Text style={{ color: T.primary, fontWeight: '700', fontSize: 13 }}>+ Create</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDark(!dark)}
            style={[styles.modeBtn, { backgroundColor: T.softBg, borderColor: T.border }]}
          >
            <Text style={{ color: T.text, fontWeight: '600', fontSize: 12 }}>
              {dark ? 'Light' : 'Dark'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* HOME TAB */}
      {tab === 'Home' && (
        <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 24 }}>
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
                    <Text style={{ color: T.primary, fontSize: 20, fontWeight: '800' }}>
                      {s.name[0]}
                    </Text>
                  </View>
                </View>
                <Text
                  numberOfLines={1}
                  style={[styles.storyName, { color: T.text }]}
                >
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
                      color: p.following ? T.text : '#000',
                      fontWeight: '700',
                      fontSize: 12,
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
                  <Text style={{ color: T.primary, fontSize: 22, fontWeight: '800', marginBottom: 4 }}>
                    {p.title}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: 13, textAlign: 'center', paddingHorizontal: 16 }}>
                    Pulse Feed Post
                  </Text>
                </View>
              )}

              <View style={styles.actionRow}>
                <View style={styles.actionLeft}>
                  <TouchableOpacity onPress={() => toggleLike(p.id)}>
                    <Text style={[styles.actionText, { color: p.liked ? '#E53935' : T.text }]}>
                      {p.liked ? '♥ Liked' : '♡ Like'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setCommentPostId(p.id)}>
                    <Text style={[styles.actionText, { color: T.text }]}>
                      Comment ({p.comments.length})
                    </Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => toggleSave(p.id)}>
                  <Text style={[styles.actionText, { color: p.saved ? T.primary : T.sub }]}>
                    {p.saved ? 'Saved' : 'Save'}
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
                  <Text style={{ color: T.sub, fontSize: 12, marginTop: 4 }}>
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
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.reelUser}>{currentReel.user}</Text>
              <Text style={styles.reelTitle}>{currentReel.caption}</Text>
              <TouchableOpacity
                onPress={() => setReelIndex((reelIndex + 1) % reels.length)}
                style={[styles.nextReelBtn, { backgroundColor: T.primary }]}
              >
                <Text style={{ color: '#000', fontWeight: '800', fontSize: 13 }}>
                  Next Reel →
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.reelActions}>
              <TouchableOpacity
                onPress={() => toggleReelLike(currentReel.id)}
                style={styles.reelActionBtn}
              >
                <Text style={{ color: currentReel.liked ? '#FF5252' : '#FFF', fontSize: 24 }}>
                  {currentReel.liked ? '♥' : '♡'}
                </Text>
                <Text style={{ color: '#FFF', fontSize: 12, marginTop: 2 }}>
                  {currentReel.likes}
                </Text>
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
            <Text style={{ color: '#000', fontWeight: '800', fontSize: 15 }}>Publish Post</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* CHAT TAB */}
      {tab === 'Chat' && (
        <View style={[styles.body, { padding: 14 }]}>
          <Text style={[styles.sectionTitle, { color: T.text }]}>Pulse Direct Chat</Text>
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
              <Text style={{ color: '#000', fontWeight: '800' }}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* PROFILE TAB */}
      {tab === 'Profile' && (
        <ScrollView style={styles.body} contentContainerStyle={{ padding: 16 }}>
          <View style={styles.profileTop}>
            <View style={[styles.profileAvatar, { backgroundColor: T.primary }]}>
              <Text style={{ color: '#000', fontSize: 32, fontWeight: '900' }}>P</Text>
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
        {['Home', 'Reels', 'Upload', 'Chat', 'Profile'].map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setTab(item)}
            style={styles.navItem}
          >
            <Text
              style={{
                color: tab === item ? T.primary : T.sub,
                fontWeight: tab === item ? '800' : '600',
                fontSize: 13,
              }}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Story Modal */}
            <Modal visible={!!storyView} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => setStoryView(null)}
            style={{ position: 'absolute', top: 50, right: 20, padding: 10 }}
          >
            <Text style={{ color: '#fff', fontSize: 24, fontWeight: 'bold' }}>✕</Text>
          </TouchableOpacity>
          {storyView && (
            <Image
              source={{ uri: storyView.image || storyView }}
              style={{ width: '90%', height: '75%', borderRadius: 16 }}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

