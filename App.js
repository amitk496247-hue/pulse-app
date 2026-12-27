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
  { id: '1', username: 'Pulse App', initial: 'P', image_url: null, music: 'Desi Beat Pulse - Amit Studio' },
  { id: '2', username: 'Amit', initial: 'A', image_url: null, music: null },
  { id: '3', username: 'Creator Hub', initial: 'C', image_url: null, music: 'Morning Vlog - Creator Circle' },
  { id: '4', username: 'Reels Zone', initial: 'R', image_url: null, music: null },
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

  const [musicModalVisible, setMusicModalVisible] = useState(false);
  const [musicTarget, setMusicTarget] = useState('post');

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
  const [selectedMusic, setSelectedMusic] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [followingMap, setFollowingMap] = useState({ p1: false, p2: true });

  const [storyModalVisible, setStoryModalVisible] = useState(false);
  const [storyImageUri, setStoryImageUri] = useState(null);
  const [storyMusic, setStoryMusic] = useState(null);
  const [storyUploading, setStoryUploading] = useState(false);
  const [viewingStory, setViewingStory] = useState(null);

  const [reels, setReels] = useState([
    {
      id: 'r1',
      username: 'Pulse App',
      caption: 'Welcome to Pulse Reels!',
      media_url: null,
      media_type: 'image',
      music: 'Desi Beat Pulse - Amit Studio',
      likes: 12,
      liked: false,
    },
  ]);
  const [reelModalVisible, setReelModalVisible] = useState(false);
  const [reelMedia, setReelMedia] = useState(null);
  const [reelMediaType, setReelMediaType] = useState('image');
  const [reelCaption, setReelCaption] = useState('');
  const [reelMusic, setReelMusic] = useState(null);
  const [reelUploading, setReelUploading] = useState(false);

  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState([
    { id: 'c1', sender: 'Pulse Bot', text: 'Welcome to Pulse Chat!', mine: false },
  ]);

  const [callModalVisible, setCallModalVisible] = useState(false);
  const [callType, setCallType] = useState('audio');
  const [callStatus, setCallStatus] = useState('Calling...');
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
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
          music: s.music || null,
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

  const openMusicPicker = (target) => {
    setMusicTarget(target);
    setMusicModalVisible(true);
  };

  const handleSelectMusic = (song) => {
    if (musicTarget === 'post') setSelectedMusic(song);
    if (musicTarget === 'story') setStoryMusic(song);
    if (musicTarget === 'reel') setReelMusic(song);
    setMusicModalVisible(false);
  };
  const handlePickStoryImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow gallery access to add a story.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled || !result.assets || !result.assets[0]) return;
      setStoryImageUri(result.assets[0].uri);
      setStoryMusic(null);
      setStoryModalVisible(true);
    } catch (error) {
      Alert.alert('Error', 'Could not open gallery.');
    }
  };

  const handlePublishStory = async () => {
    if (!storyImageUri) return;
    setStoryUploading(true);

    const musicLabel = storyMusic
      ? `${storyMusic.title} - ${storyMusic.artist || 'Unknown Artist'}`
      : null;

    const newStory = {
      id: 'story_' + Date.now(),
      username: 'You',
      initial: 'Y',
      image_url: storyImageUri,
      music: musicLabel,
    };

    setStories((prev) => [newStory, ...prev]);

    try {
      await supabase.from('stories').insert([
        {
          username: 'Amit Kumar',
          image_url: storyImageUri,
          music: musicLabel,
        },
      ]);
    } catch (err) {}

    setStoryUploading(false);
    setStoryModalVisible(false);
    setStoryImageUri(null);
    setStoryMusic(null);
    Alert.alert('Story Added', 'Your story is now live on Pulse!');
  };

  const handlePickPostImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow gallery access to upload a photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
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

  const handlePickReelMedia = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow gallery access to create a reel.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled || !result.assets || !result.assets[0]) return;
      const asset = result.assets[0];
      setReelMedia(asset.uri);
      setReelMediaType(asset.type === 'video' ? 'video' : 'image');
    } catch (error) {
      Alert.alert('Error', 'Could not open gallery.');
    }
  };

  const handlePublishReel = async () => {
    if (!reelMedia && !reelCaption.trim()) {
      Alert.alert('Empty Reel', 'Please pick a video/photo or write a caption.');
      return;
    }

    setReelUploading(true);
    const musicLabel = reelMusic
      ? `${reelMusic.title} - ${reelMusic.artist || 'Unknown Artist'}`
      : null;

    const newReel = {
      id: 'reel_' + Date.now(),
      username: 'Amit Kumar',
      caption: reelCaption.trim() || 'New Reel on Pulse',
      media_url: reelMedia,
      media_type: reelMediaType,
      music: musicLabel,
      likes: 0,
      liked: false,
    };

    setReels((prev) => [newReel, ...prev]);

    try {
      await supabase.from('reels').insert([
        {
          username: 'Amit Kumar',
          caption: newReel.caption,
          media_url: reelMedia,
          music: musicLabel,
        },
      ]);
    } catch (err) {}

    setReelUploading(false);
    setReelModalVisible(false);
    setReelMedia(null);
    setReelCaption('');
    setReelMusic(null);
    Alert.alert('Reel Published!', 'Your reel is now live in Reels tab.');
  };
  const toggleLike = (id) => {
    setPosts((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, liked: !item.liked, likes: item.liked ? item.likes - 1 : item.likes + 1 }
          : item
      )
    );
  };

  const toggleReelLike = (id) => {
    setReels((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, liked: !item.liked, likes: item.liked ? item.likes - 1 : item.likes + 1 }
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

  const startCall = (type) => {
    setCallType(type);
    setIsMuted(false);
    setIsSpeaker(type === 'video');
    setIsCameraOff(false);
    setCallStatus('Calling...');
    setCallModalVisible(true);
    setTimeout(() => setCallStatus('Connected (UI Preview)'), 1500);
  };

  const endCall = () => {
    setCallModalVisible(false);
    setCallStatus('Call Ended');
  };
  const renderHome = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.storiesBar}>
        <TouchableOpacity style={styles.storyItem} onPress={handlePickStoryImage}>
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
          <TouchableOpacity
            key={story.id}
            style={styles.storyItem}
            onPress={() => setViewingStory(story)}
          >
            <View style={styles.storyCircle}>
              {story.image_url ? (
                <Image source={{ uri: story.image_url }} style={styles.storyImage} />
              ) : (
                <Text style={styles.storyInitial}>{story.initial}</Text>
              )}
              {story.music ? (
                <View style={styles.storyMusicDot}>
                  <Ionicons name="musical-note" size={10} color="#FFFFFF" />
                </View>
              ) : null}
            </View>
            <Text style={styles.storyLabel} numberOfLines={1}>{story.username}</Text>
          </TouchableOpacity>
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

      <TouchableOpacity style={styles.musicPickerBtn} onPress={() => openMusicPicker('post')}>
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
    <View style={{ flex: 1, backgroundColor: '#111827' }}>
      <View style={styles.reelsTopBar}>
        <Text style={styles.reelsHeaderTitle}>Pulse Reels</Text>
        <TouchableOpacity style={styles.createReelBtn} onPress={() => setReelModalVisible(true)}>
          <Ionicons name="add-circle" size={18} color="#FFFFFF" />
          <Text style={styles.createReelBtnText}>Create Reel</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={reels}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 14, gap: 16 }}
        renderItem={({ item }) => (
          <View style={styles.reelCard}>
            {item.media_url && item.media_type === 'image' ? (
              <Image source={{ uri: item.media_url }} style={styles.reelMediaPreview} />
            ) : item.media_url && item.media_type === 'video' ? (
              <View style={styles.reelVideoBox}>
                <Ionicons name="play-circle" size={64} color={GREEN} />
                <Text style={{ color: '#FFFFFF', marginTop: 8, fontWeight: '600' }}>
                  Video Reel Selected
                </Text>
              </View>
            ) : (
              <View style={styles.reelVideoBox}>
                <Ionicons name="film" size={56} color={GREEN} />
                <Text style={{ color: '#D1D5DB', marginTop: 8 }}>Pulse Reel Preview</Text>
              </View>
            )}

            <View style={styles.reelOverlayInfo}>
              <View style={{ flex: 1 }}>
                <Text style={styles.reelUsername}>@{item.username}</Text>
                <Text style={styles.reelCaptionText}>{item.caption}</Text>
                {item.music ? (
                  <View style={styles.reelMusicRow}>
                    <Ionicons name="musical-notes" size={13} color="#4ADE80" />
                    <Text style={styles.reelMusicText}>{item.music}</Text>
                  </View>
                ) : null}
              </View>
              <TouchableOpacity style={styles.reelLikeBtn} onPress={() => toggleReelLike(item.id)}>
                <Ionicons
                  name={item.liked ? 'heart' : 'heart-outline'}
                  size={28}
                  color={item.liked ? '#EF4444' : '#FFFFFF'}
                />
                <Text style={styles.reelLikeCount}>{item.likes}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );

  const renderChat = () => (
    <View style={{ flex: 1 }}>
      <View style={styles.chatHeader}>
        <View style={styles.chatHeaderLeft}>
          <View style={styles.chatAvatar}>
            <Text style={styles.avatarText}>P</Text>
          </View>
          <View>
            <Text style={styles.chatUserName}>Pulse User</Text>
            <Text style={styles.chatUserStatus}>Online</Text>
          </View>
        </View>
        <View style={styles.callButtonsRow}>
          <TouchableOpacity style={styles.callIconBtn} onPress={() => startCall('audio')}>
            <Ionicons name="call" size={20} color={GREEN} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.callIconBtn} onPress={() => startCall('video')}>
            <Ionicons name="videocam" size={22} color={GREEN} />
          </TouchableOpacity>
        </View>
      </View>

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
          <Text style={styles.statNum}>{reels.length}</Text>
          <Text style={styles.statLabel}>Reels</Text>
        </View>
      </View>
    </View>
  );
  const renderMusicModal = () => {
    const activeSong =
      musicTarget === 'post' ? selectedMusic : musicTarget === 'story' ? storyMusic : reelMusic;

    return (
      <Modal visible={musicModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Song</Text>
              <TouchableOpacity onPress={() => setMusicModalVisible(false)}>
                <Ionicons name="close" size={24} color={DARK} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={musicList}
              keyExtractor={(item, idx) => String(item.id || idx)}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.musicRow} onPress={() => handleSelectMusic(item)}>
                  <Ionicons name="musical-note" size={20} color={GREEN} />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={styles.musicTitle}>{item.title}</Text>
                    <Text style={styles.musicArtist}>{item.artist || 'Unknown Artist'}</Text>
                  </View>
                  {activeSong?.title === item.title && (
                    <Ionicons name="checkmark-circle" size={22} color={GREEN} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    );
  };

  const renderAddStoryModal = () => (
    <Modal visible={storyModalVisible} animationType="slide">
      <SafeAreaView style={styles.fullDarkModal}>
        <View style={styles.darkModalHeader}>
          <TouchableOpacity onPress={() => setStoryModalVisible(false)}>
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.darkModalTitle}>Add Story</Text>
          <TouchableOpacity onPress={() => openMusicPicker('story')}>
            <Ionicons name="musical-notes" size={26} color="#4ADE80" />
          </TouchableOpacity>
        </View>

        <View style={styles.storyPreviewContainer}>
          {storyImageUri ? (
            <Image
              source={{ uri: storyImageUri }}
              style={styles.storyFullPreview}
              resizeMode="contain"
            />
          ) : null}
          {storyMusic ? (
            <View style={styles.selectedSongOverlay}>
              <Ionicons name="musical-notes" size={16} color="#FFFFFF" />
              <Text style={styles.selectedSongOverlayText}>
                {storyMusic.title} - {storyMusic.artist || 'Unknown'}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.darkModalFooter}>
          <TouchableOpacity style={styles.darkMusicBtn} onPress={() => openMusicPicker('story')}>
            <Ionicons name="musical-notes" size={20} color="#4ADE80" />
            <Text style={styles.darkMusicBtnText}>
              {storyMusic ? storyMusic.title : 'Add Song to Story'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.publishStoryBtn}
            onPress={handlePublishStory}
            disabled={storyUploading}
          >
            {storyUploading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.publishBtnText}>Share Story</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );

  const renderStoryViewer = () => (
    <Modal visible={!!viewingStory} transparent animationType="fade">
      <SafeAreaView style={styles.fullDarkModal}>
        <View style={styles.darkModalHeader}>
          <Text style={styles.darkModalTitle}>{viewingStory?.username}</Text>
          <TouchableOpacity onPress={() => setViewingStory(null)}>
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.storyPreviewContainer}>
          {viewingStory?.image_url ? (
            <Image
              source={{ uri: viewingStory.image_url }}
              style={styles.storyFullPreview}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.callAvatarLarge}>
              <Text style={styles.callAvatarLargeText}>{viewingStory?.initial}</Text>
            </View>
          )}
          {viewingStory?.music ? (
            <View style={styles.selectedSongOverlay}>
              <Ionicons name="musical-notes" size={16} color="#FFFFFF" />
              <Text style={styles.selectedSongOverlayText}>{viewingStory.music}</Text>
            </View>
          ) : null}
        </View>
      </SafeAreaView>
    </Modal>
  );

  const renderCreateReelModal = () => (
    <Modal visible={reelModalVisible} animationType="slide">
      <SafeAreaView style={styles.container}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Create New Reel</Text>
          <TouchableOpacity onPress={() => setReelModalVisible(false)}>
            <Ionicons name="close" size={24} color={DARK} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.uploadContainer}>
          <TouchableOpacity style={styles.imagePickerBox} onPress={handlePickReelMedia}>
            {reelMedia && reelMediaType === 'image' ? (
              <Image source={{ uri: reelMedia }} style={styles.pickedPreview} />
            ) : reelMedia && reelMediaType === 'video' ? (
              <View style={{ alignItems: 'center' }}>
                <Ionicons name="videocam" size={48} color={GREEN} />
                <Text style={styles.pickLabel}>Video Selected (Tap to change)</Text>
              </View>
            ) : (
              <View style={{ alignItems: 'center' }}>
                <Ionicons name="film-outline" size={48} color={GREEN} />
                <Text style={styles.pickLabel}>Tap to Select Video or Photo</Text>
              </View>
            )}
          </TouchableOpacity>

          <TextInput
            style={styles.captionInput}
            placeholder="Write a reel caption..."
            placeholderTextColor={GRAY}
            value={reelCaption}
            onChangeText={setReelCaption}
            multiline
          />

          <TouchableOpacity style={styles.musicPickerBtn} onPress={() => openMusicPicker('reel')}>
            <Ionicons name="musical-notes" size={20} color={GREEN} />
            <Text style={styles.musicPickerText}>
              {reelMusic ? `${reelMusic.title} - ${reelMusic.artist || 'Unknown Artist'}` : 'Select Song for Reel'}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={GRAY} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.publishBtn}
            onPress={handlePublishReel}
            disabled={reelUploading}
          >
            {reelUploading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.publishBtnText}>Publish Reel</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  const renderCallModal = () => (
    <Modal visible={callModalVisible} animationType="slide">
      <SafeAreaView style={styles.callScreen}>
        <View style={styles.callTop}>
          <View style={styles.callBadge}>
            <Ionicons name={callType === 'video' ? 'videocam' : 'call'} size={14} color="#FFFFFF" />
            <Text style={styles.callBadgeText}>
              {callType === 'video' ? 'Video Call' : 'Audio Call'}
            </Text>
          </View>
          <Text style={styles.callUserTitle}>Pulse User</Text>
          <Text style={styles.callStatusText}>{callStatus}</Text>
        </View>

        <View style={styles.callCenter}>
          {callType === 'video' && !isCameraOff ? (
            <View style={styles.videoPlaceholder}>
              <Ionicons name="videocam" size={64} color={GREEN} />
              <Text style={{ color: '#9CA3AF', marginTop: 10 }}>
                Live Video Stream (Connect WebRTC SDK)
              </Text>
            </View>
          ) : (
            <View style={styles.callAvatarLarge}>
              <Text style={styles.callAvatarLargeText}>P</Text>
            </View>
          )}
        </View>

        <View style={styles.callControls}>
          <TouchableOpacity
            style={[styles.ctrlBtn, isMuted && styles.ctrlBtnActive]}
            onPress={() => setIsMuted(!isMuted)}
          >
            <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={24} color="#FFFFFF" />
          </TouchableOpacity>
          {callType === 'video' && (
            <TouchableOpacity
              style={[styles.ctrlBtn, isCameraOff && styles.ctrlBtnActive]}
              onPress={() => setIsCameraOff(!isCameraOff)}
            >
              <Ionicons name={isCameraOff ? 'videocam-off' : 'videocam'} size={24} color="#FFFFFF" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.ctrlBtn, isSpeaker && styles.ctrlBtnActive]}
            onPress={() => setIsSpeaker(!isSpeaker)}
          >
            <Ionicons name={isSpeaker ? 'volume-high' : 'volume-medium'} size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.endCallBtn} onPress={endCall}>
            <Ionicons name="call" size={26} color="#FFFFFF" style={{ transform: [{ rotate: '135deg' }] }} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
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
          <TouchableOpacity onPress={handlePickStoryImage}>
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
      {renderAddStoryModal()}
      {renderStoryViewer()}
      {renderCreateReelModal()}
      {renderCallModal()}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: LIGHT_BG,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  logoText: { fontSize: 24, fontWeight: '800', color: GREEN },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  storiesBar: {
    paddingVertical: 12,
    paddingLeft: 12,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  storyItem: { alignItems: 'center', marginRight: 14, width: 68 },
  storyCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    borderColor: GREEN,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    overflow: 'visible',
  },
  storyImage: { width: 56, height: 56, borderRadius: 28 },
  storyInitial: { fontSize: 22, fontWeight: '700', color: GREEN },
  plusBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: GREEN,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  storyMusicDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: GREEN,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  storyLabel: { fontSize: 12, color: DARK, marginTop: 6 },

  postCard: { borderBottomWidth: 1, borderBottomColor: BORDER, paddingBottom: 14 },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12 },
  postUserRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#DCFCE7', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 16, fontWeight: '700', color: GREEN },
  username: { fontSize: 14, fontWeight: '700', color: DARK },
  location: { fontSize: 12, color: GRAY },
  followBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, backgroundColor: GREEN },
  followingBtn: { backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: BORDER },
  followText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  followingText: { color: DARK },
  postImage: { width: '100%', height: 320, resizeMode: 'cover' },
  welcomeBox: { width: '100%', height: 220, backgroundColor: '#F0FDF4', justifyContent: 'center', alignItems: 'center' },
  welcomeTitle: { fontSize: 22, fontWeight: '800', color: GREEN },
  welcomeSub: { fontSize: 14, color: GRAY, marginTop: 4 },
  brandBanner: { width: '100%', height: 200, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center' },
  brandBannerText: { fontSize: 72, fontWeight: '900', color: '#FFFFFF' },
  musicTag: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingTop: 8 },
  musicTagText: { fontSize: 12, color: GREEN, fontWeight: '600' },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10 },
  leftActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  captionBox: { paddingHorizontal: 12 },
  likesText: { fontWeight: '700', color: DARK, fontSize: 13, marginBottom: 4 },
  captionText: { color: DARK, fontSize: 14, lineHeight: 19 },

  uploadContainer: { padding: 16, gap: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: DARK },
  imagePickerBox: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: GREEN,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  pickedPreview: { width: '100%', height: '100%', resizeMode: 'cover' },
  pickLabel: { marginTop: 8, color: GREEN, fontWeight: '600', fontSize: 14 },
  captionInput: { borderWidth: 1, borderColor: BORDER, borderRadius: 10, padding: 12, minHeight: 80, textAlignVertical: 'top', fontSize: 14, color: DARK },
  musicPickerBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: BORDER, borderRadius: 10, padding: 14 },
  musicPickerText: { flex: 1, color: DARK, fontSize: 14, fontWeight: '500' },
  publishBtn: { backgroundColor: GREEN, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  publishBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },

  reelsTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  reelsHeaderTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  createReelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: GREEN,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  createReelBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  reelCard: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1F2937',
    borderWidth: 1,
    borderColor: '#374151',
  },
  reelMediaPreview: { width: '100%', height: 300, resizeMode: 'cover' },
  reelVideoBox: { width: '100%', height: 240, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F172A' },
  reelOverlayInfo: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  reelUsername: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  reelCaptionText: { color: '#E5E7EB', fontSize: 13, marginTop: 2 },
  reelMusicRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  reelMusicText: { color: '#4ADE80', fontSize: 12, fontWeight: '600' },
  reelLikeBtn: { alignItems: 'center' },
  reelLikeCount: { color: '#FFFFFF', fontSize: 12, fontWeight: '600', marginTop: 2 },

  fullDarkModal: { flex: 1, backgroundColor: '#000000' },
  darkModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  darkModalTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  storyPreviewContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  storyFullPreview: { width: '100%', height: '100%' },
  selectedSongOverlay: {
    position: 'absolute',
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(22, 163, 74, 0.9)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  selectedSongOverlayText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  darkModalFooter: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  darkMusicBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#111827',
  },
  darkMusicBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '500' },
  publishStoryBtn: { backgroundColor: GREEN, paddingHorizontal: 20, paddingVertical: 13, borderRadius: 10 },

  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: BORDER, backgroundColor: '#F9FAFB' },
  chatHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chatAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#DCFCE7', justifyContent: 'center', alignItems: 'center' },
  chatUserName: { fontSize: 15, fontWeight: '700', color: DARK },
  chatUserStatus: { fontSize: 11, color: GREEN },
  callButtonsRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  callIconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#DCFCE7', justifyContent: 'center', alignItems: 'center' },
  msgBubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, marginBottom: 10 },
  myMsg: { alignSelf: 'flex-end', backgroundColor: GREEN },
  otherMsg: { alignSelf: 'flex-start', backgroundColor: '#F3F4F6' },
  msgText: { fontSize: 14, color: DARK },
  chatInputRow: { flexDirection: 'row', alignItems: 'center', padding: 10, borderTopWidth: 1, borderTopColor: BORDER, gap: 8 },
  chatInput: { flex: 1, borderWidth: 1, borderColor: BORDER, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14, color: DARK },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center' },

  callScreen: { flex: 1, backgroundColor: '#111827', justifyContent: 'space-between', paddingVertical: 40, paddingHorizontal: 20 },
  callTop: { alignItems: 'center', gap: 8 },
  callBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: GREEN, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14, marginBottom: 6 },
  callBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  callUserTitle: { color: '#FFFFFF', fontSize: 26, fontWeight: '800' },
  callStatusText: { color: '#9CA3AF', fontSize: 15 },
  callCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  callAvatarLarge: { width: 120, height: 120, borderRadius: 60, backgroundColor: GREEN, justifyContent: 'center', alignItems: 'center' },
  callAvatarLargeText: { fontSize: 48, fontWeight: '900', color: '#FFFFFF' },
  videoPlaceholder: { width: '92%', height: 360, borderRadius: 20, backgroundColor: '#1F2937', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#374151' },
  callControls: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20 },
  ctrlBtn: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#374151', justifyContent: 'center', alignItems: 'center' },
  ctrlBtnActive: { backgroundColor: GREEN },
  endCallBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#EF4444', justifyContent: 'center', alignItems: 'center' },

  profileContainer: { flex: 1, alignItems: 'center', paddingTop: 40, paddingHorizontal: 20 },
  profileAvatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#DCFCE7', justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  profileAvatarText: { fontSize: 36, fontWeight: '800', color: GREEN },
  profileName: { fontSize: 20, fontWeight: '800', color: DARK },
  profileBio: { fontSize: 14, color: GRAY, marginTop: 4, marginBottom: 24 },
  statsRow: { flexDirection: 'row', gap: 36 },
  statBox: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', color: DARK },
  statLabel: { fontSize: 13, color: GRAY, marginTop: 2 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '60%', paddingBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: BORDER },
  modalTitle: { fontSize: 17, fontWeight: '700', color: DARK },
  musicRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  musicTitle: { fontSize: 15, fontWeight: '600', color: DARK },
  musicArtist: { fontSize: 12, color: GRAY, marginTop: 2 },

  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderTopColor: BORDER, backgroundColor: '#FFFFFF' },
  navItem: { alignItems: 'center', gap: 2 },
  navLabel: { fontSize: 11, color: GRAY },
});
