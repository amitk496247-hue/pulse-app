import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  FlatList,
  SafeAreaView,
  StatusBar,
  Modal,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

const GREEN = '#16A34A';
const DARK = '#111827';
const GRAY = '#6B7280';
const LIGHT_BG = '#FFFFFF';
const BORDER = '#E5E7EB';

const DEFAULT_STORIES = [
  { id: '1', username: 'Pulse App', initial: 'P', image_url: null },
  { id: '2', username: 'Amit', initial: 'A', image_url: null },
  { id: '3', username: 'Creator Hub', initial: 'C', image_url: null },
  { id: '4', username: 'Reels Zone', initial: 'R', image_url: null },
];

const DEFAULT_MUSIC = [
  { id: 'm1', title: 'Desi Beat Pulse', artist: 'Amit Studio' },
  { id: 'm2', title: 'Awadhi Vibe', artist: 'Ravi Kumar' },
  { id: 'm3', title: 'Morning Vlog', artist: 'Creator Circle' },
  { id: 'm4', title: 'Chill Acoustic', artist: 'Pulse Audio' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('Home');
  const [stories, setStories] = useState(DEFAULT_STORIES);
  const [musicList, setMusicList] = useState(DEFAULT_MUSIC);
  const [selectedMusic, setSelectedMusic] = useState(null);
  const [musicModalVisible, setMusicModalVisible] = useState(false);

  const [posts, setPosts] = useState([
    {
      id: 'p1',
      username: 'Pulse App',
      location: 'India',
      caption: 'Shared on Pulse',
      image_url: null,
      likes: 0,
      liked: false,
      music: null,
      isWelcome: false,
    },
    {
      id: 'p2',
      username: 'Pulse App',
      location: 'India',
      caption: 'Welcome to Pulse - Pulse Feed Post',
      image_url: null,
      likes: 0,
      liked: false,
      music: null,
      isWelcome: true,
    },
  ]);

  const [caption, setCaption] = useState('');
  const [pickedImage, setPickedImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [storyUploading, setStoryUploading] = useState(false);
  const [followingMap, setFollowingMap] = useState({ p1: false, p2: true });

  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState([
    { id: 'c1', sender: 'Pulse Bot', text: 'Welcome to Pulse Chat!', mine: false },
  ]);

  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      const { data: postData } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });
      if (postData && postData.length > 0) {
        const formatted = postData.map((p) => ({
          id: String(p.id),
          username: p.username || 'Amit Kumar',
          location: 'India',
          caption: p.caption || '',
          image_url: p.image_url || null,
          likes: p.likes || 0,
          liked: false,
          music: p.music || null,
          isWelcome: false,
        }));
        setPosts((prev) => [
          ...formatted,
          ...prev.filter((item) => item.id === 'p1' || item.id === 'p2'),
        ]);
      }
    } catch (e) {}

    try {
      const { data: storyData } = await supabase
        .from('stories')
        .select('*')
        .order('created_at', { ascending: false });
      if (storyData && storyData.length > 0) {
        const mappedStories = storyData.map((s) => ({
          id: String(s.id),
          username: s.username || 'Amit',
          initial: (s.username || 'A').charAt(0).toUpperCase(),
          image_url: s.image_url || null,
        }));
        setStories([...mappedStories, ...DEFAULT_STORIES]);
      }
    } catch (e) {}

    try {
      const { data: musicData } = await supabase
        .from('music')
        .select('*')
        .order('created_at', { ascending: false });
      if (musicData && musicData.length > 0) {
        setMusicList([...musicData, ...DEFAULT_MUSIC]);
      }
    } catch (e) {}
  };

  const handleAddStory = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow gallery access to add a story.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [9, 16],
        quality: 0.7,
      });

      if (result.canceled || !result.assets || !result.assets[0]) return;
      const uri = result.assets[0].uri;

      setStoryUploading(true);
      const newStory = {
        id: 'story_' + Date.now(),
        username: 'You',
        initial: 'Y',
        image_url: uri,
      };
      setStories((prev) => [newStory, ...prev]);

      try {
        await supabase.from('stories').insert([
          {
            username: 'Amit Kumar',
            image_url: uri,
          },
        ]);
      } catch (err) {}

      setStoryUploading(false);
      Alert.alert('Story Added', 'Your story is now live on Pulse!');
    } catch (error) {
      setStoryUploading(false);
      Alert.alert('Error', 'Could not open gallery.');
    }
  };
  const handlePickPostImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow gallery access to upload a photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets && result.assets[0]) {
      setPickedImage(result.assets[0].uri);
    }
  };

  const handleCreatePost = async () => {
    if (!pickedImage && !caption.trim()) {
      Alert.alert('Empty Post', 'Please pick a photo or write a caption first.');
      return;
    }

    setUploading(true);
    const musicLabel = selectedMusic
      ? `${selectedMusic.title} - ${selectedMusic.artist || 'Unknown Artist'}`
      : null;

    const newPost = {
      id: 'post_' + Date.now(),
      username: 'Amit Kumar',
      location: 'India',
      caption: caption.trim() || 'Shared on Pulse',
      image_url: pickedImage,
      likes: 0,
      liked: false,
      music: musicLabel,
      isWelcome: false,
    };

    setPosts((prev) => [newPost, ...prev]);

    try {
      await supabase.from('posts').insert([
        {
          username: 'Amit Kumar',
          caption: newPost.caption,
          image_url: pickedImage,
          music: musicLabel,
        },
      ]);
    } catch (err) {}

    setCaption('');
    setPickedImage(null);
    setSelectedMusic(null);
    setUploading(false);
    setActiveTab('Home');
    Alert.alert('Posted!', 'Your post has been shared on Pulse.');
  };

  const toggleLike = (id) => {
    setPosts((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              liked: !item.liked,
              likes: item.liked ? item.likes - 1 : item.likes + 1,
            }
          : item
      )
    );
  };

  const toggleFollow = (id) => {
    setFollowingMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const sendMessage = () => {
    if (!chatText.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), sender: 'You', text: chatText.trim(), mine: true },
    ]);
    setChatText('');
  };
  const renderHome = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.storiesBar}>
        <TouchableOpacity style={styles.storyItem} onPress={handleAddStory}>
          <View style={styles.storyCircle}>
            {storyUploading ? (
              <ActivityIndicator size="small" color={GREEN} />
            ) : (
              <Text style={styles.storyInitial}>Y</Text>
            )}
            <View style={styles.plusBadge}>
              <Ionicons name="add" size={14} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.storyLabel} numberOfLines={1}>Your Story</Text>
        </TouchableOpacity>

        {stories.map((story) => (
          <View key={story.id} style={styles.storyItem}>
            <View style={styles.storyCircle}>
              {story.image_url ? (
                <Image source={{ uri: story.image_url }} style={styles.storyImage} />
              ) : (
                <Text style={styles.storyInitial}>{story.initial}</Text>
              )}
            </View>
            <Text style={styles.storyLabel} numberOfLines={1}>{story.username}</Text>
          </View>
        ))}
      </ScrollView>

      {posts.map((post) => (
        <View key={post.id} style={styles.postCard}>
          <View style={styles.postHeader}>
            <View style={styles.postUserRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{post.username.charAt(0)}</Text>
              </View>
              <View>
                <Text style={styles.username}>{post.username}</Text>
                <Text style={styles.location}>{post.location}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.followBtn, followingMap[post.id] && styles.followingBtn]}
              onPress={() => toggleFollow(post.id)}
            >
              <Text style={[styles.followText, followingMap[post.id] && styles.followingText]}>
                {followingMap[post.id] ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
          </View>

          {post.image_url ? (
            <Image source={{ uri: post.image_url }} style={styles.postImage} />
          ) : post.isWelcome ? (
            <View style={styles.welcomeBox}>
              <Text style={styles.welcomeTitle}>Welcome to Pulse</Text>
              <Text style={styles.welcomeSub}>Pulse Feed Post</Text>
            </View>
          ) : (
            <View style={styles.brandBanner}>
              <Text style={styles.brandBannerText}>P</Text>
            </View>
          )}

          {post.music ? (
            <View style={styles.musicTag}>
              <Ionicons name="musical-notes" size={14} color={GREEN} />
              <Text style={styles.musicTagText}>{post.music}</Text>
            </View>
          ) : null}

          <View style={styles.actionsRow}>
            <View style={styles.leftActions}>
              <TouchableOpacity onPress={() => toggleLike(post.id)}>
                <Ionicons
                  name={post.liked ? 'heart' : 'heart-outline'}
                  size={26}
                  color={post.liked ? '#EF4444' : DARK}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setActiveTab('Chat')}>
                <Ionicons name="chatbubble-outline" size={24} color={DARK} />
              </TouchableOpacity>
              <TouchableOpacity>
                <Ionicons name="paper-plane-outline" size={24} color={DARK} />
              </TouchableOpacity>
            </View>
            <Ionicons name="star-outline" size={24} color={DARK} />
          </View>

          <View style={styles.captionBox}>
            <Text style={styles.likesText}>{post.likes} likes</Text>
            <Text style={styles.captionText}>
              <Text style={{ fontWeight: '700' }}>{post.username} </Text>
              {post.caption}
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderUpload = () => (
    <ScrollView contentContainerStyle={styles.uploadContainer}>
      <Text style={styles.sectionTitle}>Create New Post</Text>

      <TouchableOpacity style={styles.imagePickerBox} onPress={handlePickPostImage}>
        {pickedImage ? (
          <Image source={{ uri: pickedImage }} style={styles.pickedPreview} />
        ) : (
          <View style={{ alignItems: 'center' }}>
            <Ionicons name="image-outline" size={44} color={GREEN} />
            <Text style={styles.pickLabel}>Tap to Select Photo</Text>
          </View>
        )}
      </TouchableOpacity>

      <TextInput
        style={styles.captionInput}
        placeholder="Write a caption..."
        placeholderTextColor={GRAY}
        value={caption}
        onChangeText={setCaption}
        multiline
      />

      <TouchableOpacity style={styles.musicPickerBtn} onPress={() => setMusicModalVisible(true)}>
        <Ionicons name="musical-notes" size={20} color={GREEN} />
        <Text style={styles.musicPickerText}>
          {selectedMusic ? `${selectedMusic.title} - ${selectedMusic.artist || 'Unknown Artist'}` : 'Select Music'}
        </Text>
        <Ionicons name="chevron-forward" size={18} color={GRAY} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.publishBtn} onPress={handleCreatePost} disabled={uploading}>
        {uploading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.publishBtnText}>Post to Pulse</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );

  const renderReels = () => (
    <View style={styles.reelsContainer}>
      <Ionicons name="film-outline" size={56} color={GREEN} />
      <Text style={styles.reelsTitle}>Pulse Reels</Text>
      <Text style={styles.reelsSub}>Add a story or upload a post with music to see it here.</Text>
      <TouchableOpacity style={styles.musicPickerBtn} onPress={() => setMusicModalVisible(true)}>
        <Ionicons name="musical-notes" size={20} color={GREEN} />
        <Text style={styles.musicPickerText}>
          {selectedMusic ? `Selected: ${selectedMusic.title}` : 'Browse Music Library'}
        </Text>
      </TouchableOpacity>
    </View>
  );
  const renderChat = () => (
    <View style={{ flex: 1 }}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 14 }}
        renderItem={({ item }) => (
          <View style={[styles.msgBubble, item.mine ? styles.myMsg : styles.otherMsg]}>
            <Text style={[styles.msgText, item.mine && { color: '#FFFFFF' }]}>{item.text}</Text>
          </View>
        )}
      />
      <View style={styles.chatInputRow}>
        <TextInput
          style={styles.chatInput}
          placeholder="Message..."
          placeholderTextColor={GRAY}
          value={chatText}
          onChangeText={setChatText}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Ionicons name="send" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderProfile = () => (
    <View style={styles.profileContainer}>
      <View style={styles.profileAvatar}>
        <Text style={styles.profileAvatarText}>A</Text>
      </View>
      <Text style={styles.profileName}>Amit Kumar</Text>
      <Text style={styles.profileBio}>Digital Creator • Pulse App</Text>
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{posts.length}</Text>
          <Text style={styles.statLabel}>Posts</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{stories.length}</Text>
          <Text style={styles.statLabel}>Stories</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{musicList.length}</Text>
          <Text style={styles.statLabel}>Tracks</Text>
        </View>
      </View>
    </View>
  );

  const renderMusicModal = () => (
    <Modal visible={musicModalVisible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Music</Text>
            <TouchableOpacity onPress={() => setMusicModalVisible(false)}>
              <Ionicons name="close" size={24} color={DARK} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={musicList}
            keyExtractor={(item, idx) => String(item.id || idx)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.musicRow}
                onPress={() => {
                  setSelectedMusic(item);
                  setMusicModalVisible(false);
                }}
              >
                <Ionicons name="musical-note" size={20} color={GREEN} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={styles.musicTitle}>{item.title}</Text>
                  <Text style={styles.musicArtist}>{item.artist || 'Unknown Artist'}</Text>
                </View>
                {selectedMusic?.title === item.title && (
                  <Ionicons name="checkmark-circle" size={22} color={GREEN} />
                )}
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.topHeader}>
        <Text style={styles.logoText}>Pulse</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => setActiveTab('Upload')}>
            <Ionicons name="add" size={28} color={DARK} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleAddStory}>
            <Ionicons name="heart-outline" size={24} color={DARK} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab('Chat')}>
            <Ionicons name="chatbubble-ellipses-outline" size={24} color={DARK} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flex: 1 }}>
        {activeTab === 'Home' && renderHome()}
        {activeTab === 'Reels' && renderReels()}
        {activeTab === 'Upload' && renderUpload()}
        {activeTab === 'Chat' && renderChat()}
        {activeTab === 'Profile' && renderProfile()}
      </View>

      <View style={styles.bottomNav}>
        {[
          { key: 'Home', icon: 'home' },
          { key: 'Reels', icon: 'film' },
          { key: 'Upload', icon: 'add-circle' },
          { key: 'Chat', icon: 'chatbubble-ellipses' },
          { key: 'Profile', icon: 'person' },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity key={tab.key} style={styles.navItem} onPress={() => setActiveTab(tab.key)}>
              <Ionicons name={active ? tab.icon : `${tab.icon}-outline`} size={24} color={active ? GREEN : GRAY} />
              <Text style={[styles.navLabel, active && { color: GREEN, fontWeight: '700' }]}>{tab.key}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {renderMusicModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: LIGHT_BG, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: BORDER },
  logoText: { fontSize: 24, fontWeight: '800', color: GREEN },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  storiesBar: { paddingVertical: 12, paddingLeft: 12, borderBottomWidth: 1, borderBottomColor: BORDER },
  storyItem: { alignItems: 'center', marginRight: 14, width: 68 },
  storyCircle: { width: 62, height: 62, borderRadius: 31, borderWidth: 2, borderColor: GREEN, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F0FDF4', overflow: 'visible' },
  storyImage: { width: 56, height: 56, borderRadius: 28 },
  storyInitial: { fontSize: 20, fontWeight: '700', color: GREEN },
  plusBadge: { position: 'absolute', bottom: -2, right: -2, width: 22, height: 22, borderRadius: 11, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFFFFF' },
  storyLabel: { fontSize: 11, color: DARK, marginTop: 4, textAlign: 'center' },
  postCard: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: BORDER, marginBottom: 8 },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12 },
  postUserRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  username: { fontSize: 14, fontWeight: '700', color: DARK },
  location: { fontSize: 12, color: GRAY },
  followBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6, backgroundColor: GREEN },
  followingBtn: { backgroundColor: '#F3F4F6' },
  followText: { color: '#FFFFFF', fontWeight: '600', fontSize: 12 },
  followingText: { color: DARK },
  postImage: { width: '100%', height: 340, resizeMode: 'cover' },
  welcomeBox: { width: '100%', height: 220, backgroundColor: '#F0FDF4', justifyContent: 'center', alignItems: 'center' },
  welcomeTitle: { fontSize: 22, fontWeight: '800', color: GREEN },
  welcomeSub: { fontSize: 14, color: GRAY, marginTop: 4 },
  brandBanner: { width: '100%', height: 220, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center' },
  brandBannerText: { fontSize: 72, fontWeight: '900', color: '#FFFFFF' },
  musicTag: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 8, gap: 6 },
  musicTagText: { fontSize: 12, color: GREEN, fontWeight: '600' },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10 },
  leftActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  captionBox: { paddingHorizontal: 12, paddingBottom: 12 },
  likesText: { fontSize: 13, fontWeight: '700', color: DARK, marginBottom: 4 },
  captionText: { fontSize: 14, color: DARK },
  uploadContainer: { padding: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: DARK, marginBottom: 16 },
  imagePickerBox: { width: '100%', height: 240, borderRadius: 12, borderWidth: 1.5, borderColor: BORDER, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB', marginBottom: 16, overflow: 'hidden' },
  pickedPreview: { width: '100%', height: '100%', resizeMode: 'cover' },
  pickLabel: { fontSize: 14, color: GREEN, fontWeight: '600', marginTop: 8 },
  captionInput: { borderWidth: 1, borderColor: BORDER, borderRadius: 10, padding: 12, minHeight: 80, textAlignVertical: 'top', color: DARK, fontSize: 14, marginBottom: 14 },
  musicPickerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: BORDER, borderRadius: 10, padding: 14, marginBottom: 16, backgroundColor: '#F9FAFB' },
  musicPickerText: { flex: 1, marginLeft: 10, color: DARK, fontSize: 14, fontWeight: '500' },
  publishBtn: { backgroundColor: GREEN, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  publishBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  reelsContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  reelsTitle: { fontSize: 22, fontWeight: '800', color: DARK, marginTop: 12 },
  reelsSub: { fontSize: 14, color: GRAY, textAlign: 'center', marginTop: 6, marginBottom: 20 },
  msgBubble: { maxWidth: '80%', padding: 12, borderRadius: 14, marginBottom: 10 },
  myMsg: { alignSelf: 'flex-end', backgroundColor: GREEN },
  otherMsg: { alignSelf: 'flex-start', backgroundColor: '#F3F4F6' },
  msgText: { fontSize: 14, color: DARK },
  chatInputRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderTopWidth: 1, borderTopColor: BORDER },
  chatInput: { flex: 1, borderWidth: 1, borderColor: BORDER, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, color: DARK, marginRight: 8 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center' },
  profileContainer: { flex: 1, alignItems: 'center', paddingTop: 40, paddingHorizontal: 20 },
  profileAvatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  profileAvatarText: { fontSize: 36, fontWeight: '800', color: '#FFFFFF' },
  profileName: { fontSize: 22, fontWeight: '800', color: DARK },
  profileBio: { fontSize: 14, color: GRAY, marginTop: 4, marginBottom: 24 },
  statsRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-around', paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: BORDER },
  statBox: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', color: DARK },
  statLabel: { fontSize: 12, color: GRAY, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, maxHeight: '60%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: DARK },
  musicRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: BORDER },
  musicTitle: { fontSize: 15, fontWeight: '600', color: DARK },
  musicArtist: { fontSize: 12, color: GRAY },
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderTopColor: BORDER, backgroundColor: '#FFFFFF' },
  navItem: { alignItems: 'center' },
  navLabel: { fontSize: 10, color: GRAY, marginTop: 2 },
});
