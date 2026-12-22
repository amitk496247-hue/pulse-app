import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, Modal, Alert, Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
const LIGHT = {
  bg: '#FFFFFF', card: '#F7FAF8',
  border: '#E0EAE4',
  text: '#111111', sub: '#666666',
  primary: '#159B65',
  badgeBg: '#DCEFE4', inputBg: '#FFFFFF',
};

const DARK = {
  bg: '#0D1110', card: '#161C1A',
  border: '#24302C',
  text: '#FFFFFF', sub: '#A0B0AA',
  primary: '#00E676',
  badgeBg: '#123326', inputBg: '#1D2522',
};
const INITIAL_STORIES = [
  { id: '1', name: 'Your Story', bio: 'Pulse Founder | Vlogs', content: 'Welcome to Pulse!', image: null },
  { id: '2', name: 'Amit', bio: 'Vlogs & Reels Creator', content: 'Naya vlog aa raha hai!', image: null },
  { id: '3', name: 'Ravi', bio: 'Singer & Music Lover', content: 'New song teaser soon.', image: null },
  { id: '4', name: 'Rahul', bio: 'Travel & Photography', content: 'Exploring new places.', image: null },
  { id: '5', name: 'Vikas', bio: 'Gaming & Tech', content: 'Live tonight!', image: null },
  { id: '6', name: 'Lalu', bio: 'Comedy & Desi Vibes', content: 'Desi comedy video.', image: null },
];const USERS = {
  'Pulse App': {

  
        name: 'Pulse App',
         
    
         bio: 'Creator | Vlogs & Reels | Pulse Founder',

    followers: '1.4M',
  },
  'Creator Community': {
    name: 'Creator Community',
    bio: 'Sabhi creators ka apna manch!',
    followers: '850K',
  },
};const INITIAL_POSTS = [
  {
    id: '1',
    user:    'Pulse App',

    followers: '1.4M',
    title: 'Welcome to Pulse!',
    caption: 'Apna naya social media app ban raha hai! Story, Reels, Photo Upload aur Chat sab ready!',
    image: null,
    likes: 45200,
    liked: false,
    following: false,
    comments: ['Bahut badhiya app hai!', 'Dark aur White dono mast lag rahe hain!'],
  },
  {
    id: '2',
    user: 'Creator Community',
    followers: '850K',
    title: 'Creator Zone',
    caption: 'Yahan sabhi creators apni HD videos aur photos share kar sakte hain.',
    image: null,
    likes: 12400,
    liked: false,
    following: false,
    comments: ['Awesome!'],
  },
];const INITIAL_REELS = [
  {
    id: 'r1',
       user: 'Pulse App',
    
    title: 'Pulse Demo HD Reel',
        uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        
  },
];

const INITIAL_CHATS = [
  { id: '1', name: 'Amit', msg: 'App kaisa lag raha hai?' },
  { id: '2', name: 'Ravi', msg: 'Naya gaana upload kiya hai, dekho!' },
  { id: '3', name: 'Rahul', msg: 'Bahut sahi design hai bhai.' },
];
export default function App() {
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState('Home');
  const [stories, setStories] = useState(INITIAL_STORIES);
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [reelIndex, setReelIndex] = useState(0);
  const [selectedUser, setSelectedUser] = useState(null);
  const [storyView, setStoryView] = useState(null);
  const [commentPostId, setCommentPostId] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newImage, setNewImage] = useState(null);
  const [chatMsg, setChatMsg] = useState('');
  const [chats, setChats] = useState(INITIAL_CHATS);
  const theme = dark ? DARK : LIGHT;
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return Alert.alert('Permission needed', 'Gallery se photo lene ke liye permission dein.');
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setNewImage(result.assets[0].uri);
    }
  };

  const pickVideo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return Alert.alert('Permission needed', 'Gallery se video lene ke liye permission dein.');
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsEditing: false,
      quality: 1,
    });
    if (!result.canceled) {
      const vid = {
        id: Date.now().toString(),
        user: 'Amit Desi Vlogs UP 36',
        title: newTitle || 'New HD Reel',
        uri: result.assets[0].uri,
      };
      setReels([vid, ...reels]);
      setReelIndex(0);
      setNewTitle('');
      setTab('Reels');
    }
  };
  const addPost = () => {
    if (!newTitle.trim() && !newImage) {
      return Alert.alert('Pulse', 'Title likhein ya photo chunein.');
    }
    const p = {
      id: Date.now().toString(),
      user: 'Amit Desi Vlogs UP 36',
      followers: '1.4M',
      title: newTitle || 'New Post',
      caption: newCaption || 'Shared on Pulse',
      image: newImage,
      likes: 0,
      liked: false,
      following: false,
      comments: [],
    };
    setPosts([p, ...posts]);
    setNewTitle('');
    setNewCaption('');
    setNewImage(null);
    setTab('Home');
  };

  const toggleLike = (id) => {
    setPosts(posts.map(p =>
      p.id === id
        ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
        : p
    ));
  };

  const toggleFollow = (id) => {
    setPosts(posts.map(p =>
      p.id === id ? { ...p, following: !p.following } : p
    ));
  };

  const addComment = () => {
    if (!commentText.trim()) return;
    setPosts(posts.map(p =>
      p.id === commentPostId
        ? { ...p, comments: [...p.comments, commentText.trim()] }
        : p
    ));
    setCommentText('');
  };

  const sendChat = () => {
    if (!chatMsg.trim()) return;
    setChats([...chats, { id: Date.now().toString(), name: 'You', msg: chatMsg.trim() }]);
    setChatMsg('');
  };  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.logo, { color: theme.primary }]}>Pulse</Text>
        <TouchableOpacity
          onPress={() => setDark(!dark)}
          style={[styles.modeBtn, { backgroundColor: theme.badgeBg }]}
        >
          <Text style={{ color: theme.primary, fontWeight: '700', fontSize: 12 }}>
            {dark ? '☀️ Light' : '🌙 Dark'}
          </Text>
        </TouchableOpacity>
      </View>

      {tab === 'Home' && (
        <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.storyRow}>
            {stories.map(s => (
              <TouchableOpacity
                key={s.id}
                onPress={() => setStoryView(s)}
                style={styles.storyItem}
              >
                <View style={[styles.storyRing, { borderColor: theme.primary }]}>
                  <View style={[styles.storyCircle, { backgroundColor: theme.badgeBg }]}>
                    <Text style={{ color: theme.primary, fontWeight: 'bold', fontSize: 18 }}>
                      {s.name[0]}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.storyName, { color: theme.text }]} numberOfLines={1}>
                  {s.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {posts.map(p => (
            <View key={p.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.postHeader}>
                <TouchableOpacity onPress={() => setSelectedUser(USERS[p.user] || { name: p.user, bio: 'Pulse Creator', followers: p.followers })}>
                  <Text style={[styles.postUser, { color: theme.text }]}>{p.user}</Text>
                  <Text style={{ color: theme.sub, fontSize: 11 }}>{p.followers} followers</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => toggleFollow(p.id)}
                  style={[styles.followBtn, { backgroundColor: p.following ? theme.badgeBg : theme.primary }]}
                >
                  <Text style={{ color: p.following ? theme.primary : '#fff', fontWeight: '700', fontSize: 12 }}>
                    {p.following ? 'Following' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.postTitle, { color: theme.text }]}>{p.title}</Text>
              <Text style={{ color: theme.sub, marginBottom: 8 }}>{p.caption}</Text>
              {p.image && <Image source={{ uri: p.image }} style={styles.postImg} />}
              <View style={styles.actionRow}>
                <TouchableOpacity onPress={() => toggleLike(p.id)}>
                  <Text style={{ color: p.liked ? '#E53935' : theme.text, fontWeight: '600' }}>
                    {p.liked ? '❤️' : '🤍'} {p.likes}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setCommentPostId(p.id)}>
                  <Text style={{ color: theme.text, fontWeight: '600' }}>
                    💬 {p.comments.length}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {tab === 'Reels' && (
        <View style={styles.reelsWrap}>
          {reels.length > 0 && (
            <View style={{ flex: 1, width: '100%' }}>
              <Video
                source={{ uri: reels[reelIndex].uri }}
                style={{ flex: 1, width: '100%' }}
                useNativeControls
                resizeMode="contain"
videoStyle={{ width: '100%', height: '100%', objectFit: 'contain' }}

                
                shouldPlay
                isLooping
              />
              <View style={styles.reelOverlay}>
                <Text style={styles.reelUser}>{reels[reelIndex].user}</Text>
                <Text style={styles.reelTitle}>{reels[reelIndex].title}</Text>
                <TouchableOpacity
                  onPress={() => setReelIndex((reelIndex + 1) % reels.length)}
                  style={styles.nextReelBtn}
                >
                  <Text style={{ color: '#fff', fontWeight: '700' }}>Next Reel ⏭</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}

      {tab === 'Upload' && (
        <ScrollView style={styles.body}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Create Post / HD Reel</Text>
          <TextInput
            placeholder="Title likhein..."
            placeholderTextColor={theme.sub}
            value={newTitle}
            onChangeText={setNewTitle}
            style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          />
          <TextInput
            placeholder="Caption likhein..."
            placeholderTextColor={theme.sub}
            value={newCaption}
            onChangeText={setNewCaption}
            style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          />
          <TouchableOpacity onPress={pickImage} style={[styles.primaryBtn, { backgroundColor: theme.badgeBg }]}>
            <Text style={{ color: theme.primary, fontWeight: '700' }}>📷 Gallery se Photo chunein</Text>
          </TouchableOpacity>
          {newImage && <Image source={{ uri: newImage }} style={styles.postImg} />}
          <TouchableOpacity onPress={addPost} style={[styles.primaryBtn, { backgroundColor: theme.primary }]}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>✅ Post Share Karein</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={pickVideo} style={[styles.primaryBtn, { backgroundColor: '#1E88E5' }]}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>🎬 HD Reel Video Upload Karein</Text>
          </TouchableOpacity>
        </ScrollView>
      )}      {tab === 'Chat' && (
        <View style={styles.body}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Messages</Text>
          <ScrollView style={{ flex: 1 }}>
            {chats.map(c => (
              <View key={c.id} style={[styles.chatCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={{ color: theme.primary, fontWeight: '700' }}>{c.name}</Text>
                <Text style={{ color: theme.text, marginTop: 2 }}>{c.msg}</Text>
              </View>
            ))}
          </ScrollView>
          <View style={styles.chatInputRow}>
            <TextInput
              placeholder="Message likhein..."
              placeholderTextColor={theme.sub}
              value={chatMsg}
              onChangeText={setChatMsg}
              style={[styles.input, { flex: 1, marginBottom: 0, backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
            />
            <TouchableOpacity onPress={sendChat} style={[styles.sendBtn, { backgroundColor: theme.primary }]}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {tab === 'Profile' && (
        <ScrollView style={styles.body}>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center' }]}>
            <View style={[styles.profileAvatar, { backgroundColor: theme.badgeBg }]}>
              <Text style={{ color: theme.primary, fontSize: 28, fontWeight: 'bold' }}>A</Text>
            </View>
            <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 8 }]}>Amit Desi Vlogs UP 36</Text>
            <Text style={{ color: theme.sub, textAlign: 'center' }}>Creator | Vlogs & Reels | Pulse Founder</Text>
            <Text style={{ color: theme.primary, fontWeight: '700', marginTop: 6 }}>1.4M Followers • {posts.length} Posts</Text>
          </View>
        </ScrollView>
      )}

      <View style={[styles.nav, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
        {['Home', 'Reels', 'Upload', 'Chat', 'Profile'].map(t => (
          <TouchableOpacity key={t} onPress={() => setTab(t)} style={styles.navItem}>
            <Text style={{ color: tab === t ? theme.primary : theme.sub, fontWeight: tab === t ? '800' : '500', fontSize: 12 }}>
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Modal visible={!!storyView} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionTitle, { color: theme.primary }]}>{storyView?.name}</Text>
            <Text style={{ color: theme.sub, marginBottom: 8 }}>{storyView?.bio}</Text>
            <Text style={{ color: theme.text, fontSize: 16, marginBottom: 16 }}>{storyView?.content}</Text>
            <TouchableOpacity onPress={() => setStoryView(null)} style={[styles.primaryBtn, { backgroundColor: theme.primary }]}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={!!selectedUser} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>{selectedUser?.name}</Text>
            <Text style={{ color: theme.sub, marginBottom: 6 }}>{selectedUser?.bio}</Text>
            <Text style={{ color: theme.primary, fontWeight: '700', marginBottom: 16 }}>{selectedUser?.followers} Followers</Text>
            <TouchableOpacity onPress={() => setSelectedUser(null)} style={[styles.primaryBtn, { backgroundColor: theme.primary }]}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={!!commentPostId} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Comments</Text>
            <ScrollView style={{ maxHeight: 150, marginBottom: 10 }}>
              {(posts.find(p => p.id === commentPostId)?.comments || []).map((cm, i) => (
                <Text key={i} style={{ color: theme.text, paddingVertical: 4 }}>• {cm}</Text>
              ))}
            </ScrollView>
            <TextInput
              placeholder="Comment likhein..."
              placeholderTextColor={theme.sub}
              value={commentText}
              onChangeText={setCommentText}
              style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
            />
            <TouchableOpacity onPress={addComment} style={[styles.primaryBtn, { backgroundColor: theme.primary }]}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Add Comment</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setCommentPostId(null)} style={[styles.primaryBtn, { backgroundColor: theme.badgeBg }]}>
              <Text style={{ color: theme.primary, fontWeight: '700' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 42, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logo: { fontSize: 24, fontWeight: '900' },
  modeBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  body: { flex: 1, padding: 12 },
  storyRow: { marginBottom: 12 },
  storyItem: { alignItems: 'center', marginRight: 12, width: 64 },
  storyRing: { borderWidth: 2, borderRadius: 32, padding: 2 },
  storyCircle: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center' },
  storyName: { fontSize: 11, marginTop: 4 },
  card: { borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 12 },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  postUser: { fontWeight: '700', fontSize: 14 },
  followBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 16 },
  postTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  postImg: { width: '100%', height: 220, borderRadius: 10, marginVertical: 8 },
  actionRow: { flexDirection: 'row', gap: 20, marginTop: 6 },
  reelsWrap: { flex: 1, backgroundColor: '#000' },
  reelOverlay: { position: 'absolute', bottom: 20, left: 16, right: 16 },
  reelUser: { color: '#fff', fontWeight: '800', fontSize: 16 },
  reelTitle: { color: '#eee', marginBottom: 10 },
  nextReelBtn: { backgroundColor: 'rgba(0,0,0,0.6)', padding: 10, borderRadius: 10, alignSelf: 'flex-start' },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 10 },
  input: { borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 10 },
  primaryBtn: { padding: 12, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  chatCard: { borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 8 },
  chatInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 8 },
  sendBtn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10 },
  profileAvatar: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center' },
  nav: { flexDirection: 'row', borderTopWidth: 1, paddingVertical: 12 },
  navItem: { flex: 1, alignItems: 'center' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: 16, padding: 18 },
});


