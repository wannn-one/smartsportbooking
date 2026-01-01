import React, { useState, useEffect } from 'react';
import { Page, User, Sport, Booking, Tournament, Coach, PublicUser } from './types';
import { SplashScreen } from './screens/SplashScreen';
import { LoginScreen } from './screens/LoginScreen';
import { HomeScreen } from './screens/HomeScreen';
import { BookingScreen } from './screens/BookingScreen';
import { ConfirmationScreen } from './screens/ConfirmationScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { NotificationScreen } from './screens/NotificationScreen';
import { SettingsScreen } from './screens/SettingsScreen';
// import { MyWalletScreen } from './screens/MyWalletScreen';
import { HelpCenterScreen } from './screens/HelpCenterScreen';
import { MyBookingsScreen } from './screens/MyBookingsScreen';
import { BookingTicketScreen } from './screens/BookingTicketScreen';
import { EditProfileScreen } from './screens/EditProfileScreen';
import { ChangePasswordScreen } from './screens/ChangePasswordScreen';
import { AboutUsScreen } from './screens/AboutUsScreen';
import { TermsOfServiceScreen } from './screens/TermsOfServiceScreen';
import { PrivacyPolicyScreen } from './screens/PrivacyPolicyScreen';
import { CommunityScreen } from './screens/CommunityScreen';
import { TournamentsScreen } from './screens/TournamentsScreen';
import { TournamentRegistrationScreen } from './screens/TournamentRegistrationScreen';
import { TournamentConfirmationScreen } from './screens/TournamentConfirmationScreen';
import { TournamentRegistrationFailedScreen } from './screens/TournamentRegistrationFailedScreen';
import { TournamentRegistrationDetailScreen } from './screens/TournamentRegistrationDetailScreen';
import { TournamentBracketScreen } from './screens/TournamentBracketScreen';
import { TournamentResultsScreen } from './screens/TournamentResultsScreen';
// import { ReferralScreen } from './screens/ReferralScreen';
// import { RewardsScreen } from './screens/RewardsScreen';
import { CoachProfileScreen } from './screens/CoachProfileScreen';
import { CoachBookingScreen } from './screens/CoachBookingScreen';
import { CoachBookingConfirmationScreen } from './screens/CoachBookingConfirmationScreen';
import { UserProfileScreen } from './screens/UserProfileScreen';
import { ChallengePlayerScreen } from './screens/ChallengePlayerScreen';
import { ChallengeConfirmationScreen } from './screens/ChallengeConfirmationScreen';
import { AdminDashboardScreen } from './screens/admin/AdminDashboardScreen';
import { AdminTournamentsScreen } from './screens/admin/AdminTournamentsScreen';
import { AdminTournamentDetailScreen } from './screens/admin/AdminTournamentDetailScreen';
import { AdminCommunityScreen } from './screens/admin/AdminCommunityScreen';
import { PostDetailScreen } from './screens/PostDetailScreen';
import { BottomNav } from './components/BottomNav';
import { MOCK_PUBLIC_USERS } from './constants';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';

export type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState<Page>(Page.Home);
  const [theme, setTheme] = useState<Theme>('light');
  const [isBooking, setIsBooking] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [notificationBackPage, setNotificationBackPage] = useState<Page>(Page.Profile);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userProfileBackPage, setUserProfileBackPage] = useState<Page>(Page.Community);
  const [challengedUser, setChallengedUser] = useState<PublicUser | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const { user: authUser, loading, signOut } = useAuth();

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Handle URL Routing for Deep Links
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith('/post/')) {
        const postId = path.split('/post/')[1];
        if (postId) {
            setSelectedPostId(postId);
            setActivePage(Page.PostDetail);
        }
    }
  }, []);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (authUser) {
        const { data: userProfile } = await supabase
          .from('users')
          .select('role')
          .eq('id', authUser.id)
          .single();

        setUser({
          name: (authUser.user_metadata as any)?.full_name || (authUser.email?.split('@')[0] ?? 'User'),
          email: authUser.email ?? '',
          avatarUrl: (authUser.user_metadata as any)?.avatar_url || 'https://picsum.photos/seed/user/200',
          referralCode: 'WELCOME',
          rewardPoints: 0,
          ranking: 0,
          role: userProfile?.role,

        });

        console.log(user);
      } else {
        setUser(null);
      }
    };

    fetchUserProfile();
  }, [authUser]);

  const handleLogout = async () => {
    await signOut();
    setUser(null);
    setActivePage(Page.Home);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleStartBooking = () => {
    setIsBooking(true);
    setActivePage(Page.BookingFlow);
  };
  
  const handleBookingComplete = () => {
    setActivePage(Page.Confirmation);
  }

  const handleBackToHome = () => {
    setIsBooking(false);
    setActivePage(Page.Home);
  }

  const handleViewTicket = (booking: Booking) => {
    setSelectedBooking(booking);
    setActivePage(Page.BookingTicket);
  };

  const handleBackToBookings = () => {
    setSelectedBooking(null);
    setActivePage(Page.Bookings);
  };
  
  const handleBackToTournaments = () => {
      setSelectedTournament(null);
      setActivePage(Page.Tournaments);
  }

  const handleOpenNotifications = (backPage: Page) => {
      setNotificationBackPage(backPage);
      setActivePage(Page.Notifications);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    setActivePage(Page.Profile);
  };

  const handleStartTournamentRegistration = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setActivePage(Page.TournamentRegistration);
  };
  
  const handleTournamentRegistrationComplete = () => {
    setActivePage(Page.TournamentConfirmation);
  };

  const handleTournamentRegistrationFailed = () => {
    setActivePage(Page.TournamentRegistrationFailed);
  };

  const handleViewTournamentRegistration = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setActivePage(Page.TournamentRegistrationDetail);
  };
  
  const handleViewBracket = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setActivePage(Page.TournamentBracket);
  };

  const handleViewResults = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setActivePage(Page.TournamentResults);
  };

  const handleViewCoachProfile = (coach: Coach) => {
    setSelectedCoach(coach);
    setActivePage(Page.CoachProfile);
  };

  const handleStartCoachBooking = (coach: Coach) => {
    setSelectedCoach(coach);
    setActivePage(Page.CoachBookingFlow);
  };

  const handleCoachBookingComplete = () => {
    setActivePage(Page.CoachBookingConfirmation);
  };

  const handleViewUserProfile = (userId: string, backPage: Page) => {
    setSelectedUserId(userId);
    setUserProfileBackPage(backPage);
    setActivePage(Page.UserProfile);
  };
  
  const handleStartChallenge = (user: PublicUser) => {
    setChallengedUser(user);
    setActivePage(Page.ChallengePlayer);
  };
  
  const handleSendChallenge = () => {
    setActivePage(Page.ChallengeConfirmation);
  };


  const renderActivePage = () => {
    const userToShow = MOCK_PUBLIC_USERS.find(u => u.id === selectedUserId);
    switch (activePage) {
      case Page.Home:
        return user && <HomeScreen user={user} onStartBooking={handleStartBooking} onViewNotifications={() => handleOpenNotifications(Page.Home)} />;
      case Page.BookingFlow:
        return isBooking && <BookingScreen onBookingComplete={handleBookingComplete} onBack={handleBackToHome} />;
      case Page.Confirmation:
        return <ConfirmationScreen onDone={handleBackToHome} setActivePage={setActivePage}/>;
      case Page.Bookings:
        return <MyBookingsScreen onViewTicket={handleViewTicket} />;
      case Page.Community:
        return <CommunityScreen onViewCoachProfile={handleViewCoachProfile} onViewUserProfile={(userId) => handleViewUserProfile(userId, Page.Community)} />;
      case Page.Tournaments:
        return <TournamentsScreen onRegister={handleStartTournamentRegistration} onViewBracket={handleViewBracket} onViewResults={handleViewResults} onViewUserProfile={(userId) => handleViewUserProfile(userId, Page.Tournaments)} onViewRegistration={handleViewTournamentRegistration} />;
      case Page.Profile:
        return user && <ProfileScreen user={user} onLogout={handleLogout} setActivePage={setActivePage} theme={theme} toggleTheme={toggleTheme} />;
      case Page.Notifications:
        return <NotificationScreen onBack={() => setActivePage(notificationBackPage)} />;
      case Page.Settings:
        return <SettingsScreen onBack={() => setActivePage(Page.Profile)} onNavigate={setActivePage} />;
      // case Page.MyWallet:
      //   return <MyWalletScreen onBack={() => setActivePage(Page.Profile)} />;
      case Page.HelpCenter:
        return <HelpCenterScreen onBack={() => setActivePage(Page.Profile)} />;
      case Page.BookingTicket:
        return selectedBooking && <BookingTicketScreen booking={selectedBooking} onBack={handleBackToBookings} />;
      case Page.EditProfile:
        return user && <EditProfileScreen user={user} onBack={() => setActivePage(Page.Settings)} onSave={handleUpdateUser} />;
      case Page.ChangePassword:
        return <ChangePasswordScreen onBack={() => setActivePage(Page.Settings)} />;
      case Page.AboutUs:
        return <AboutUsScreen onBack={() => setActivePage(Page.Settings)} />;
      case Page.TermsOfService:
        return <TermsOfServiceScreen onBack={() => setActivePage(Page.Settings)} />;
      case Page.PrivacyPolicy:
        return <PrivacyPolicyScreen onBack={() => setActivePage(Page.Settings)} />;
      case Page.TournamentRegistration:
        return selectedTournament && (
          <TournamentRegistrationScreen 
            tournament={selectedTournament} 
            onBack={handleBackToTournaments} 
            onConfirm={handleTournamentRegistrationComplete}
            onRegistrationFailed={handleTournamentRegistrationFailed}
          />
        );
      case Page.TournamentConfirmation:
        return <TournamentConfirmationScreen onGoToTournaments={() => setActivePage(Page.Tournaments)} onGoToBookings={() => setActivePage(Page.Bookings)} />;
      case Page.TournamentRegistrationFailed:
        return <TournamentRegistrationFailedScreen onGoToTournaments={() => setActivePage(Page.Tournaments)} onGoToBookings={() => setActivePage(Page.Bookings)} />;
      case Page.TournamentRegistrationDetail:
        return selectedTournament && <TournamentRegistrationDetailScreen tournament={selectedTournament} onBack={handleBackToTournaments} />;
      case Page.TournamentBracket:
        return selectedTournament && <TournamentBracketScreen tournament={selectedTournament} onBack={handleBackToTournaments} />;
      case Page.TournamentResults:
        return selectedTournament && <TournamentResultsScreen tournament={selectedTournament} onBack={handleBackToTournaments} />;
      // case Page.Referral:
      //   return user && <ReferralScreen user={user} onBack={() => setActivePage(Page.Profile)} onViewUserProfile={(userId) => handleViewUserProfile(userId, Page.Referral)} />;
      // case Page.Rewards:
      //   return user && <RewardsScreen user={user} onBack={() => setActivePage(Page.Profile)} />;
      case Page.CoachProfile:
        return selectedCoach && <CoachProfileScreen coach={selectedCoach} onBack={() => setActivePage(Page.Community)} onBookSession={handleStartCoachBooking} />;
      case Page.CoachBookingFlow:
        return selectedCoach && <CoachBookingScreen coach={selectedCoach} onBack={() => setActivePage(Page.CoachProfile)} onConfirmBooking={handleCoachBookingComplete} />;
      case Page.CoachBookingConfirmation:
        return <CoachBookingConfirmationScreen onDone={() => setActivePage(Page.Community)} />;
      case Page.UserProfile:
        return userToShow && <UserProfileScreen user={userToShow} onBack={() => setActivePage(userProfileBackPage)} onChallenge={handleStartChallenge} />;
      case Page.ChallengePlayer:
        return challengedUser && <ChallengePlayerScreen user={challengedUser} onBack={() => setActivePage(Page.UserProfile)} onSendChallenge={handleSendChallenge} />;
      case Page.ChallengeConfirmation:
        return <ChallengeConfirmationScreen onDone={() => setActivePage(Page.UserProfile)} />;
      case Page.ChallengeConfirmation:
        return <ChallengeConfirmationScreen onDone={() => setActivePage(Page.UserProfile)} />;
      case Page.AdminDashboard:
        return <AdminDashboardScreen onBack={() => setActivePage(Page.Profile)} onNavigate={setActivePage} />;
      case Page.AdminTournaments:
        return <AdminTournamentsScreen onBack={() => setActivePage(Page.AdminDashboard)} onNavigate={setActivePage} onSelectTournament={setSelectedTournament} />;
      case Page.AdminTournamentDetail:
        return selectedTournament && <AdminTournamentDetailScreen tournament={selectedTournament} onBack={() => setActivePage(Page.AdminTournaments)} />;
      case Page.AdminCommunity:
        return <AdminCommunityScreen onBack={() => setActivePage(Page.AdminDashboard)} />;
      case Page.PostDetail:
        return selectedPostId && (
            <PostDetailScreen 
                postId={selectedPostId} 
                onBack={() => {
                    // Reset URL to root when going back
                    window.history.pushState({}, '', '/');
                    setActivePage(Page.Community);
                }}
                onViewUserProfile={(userId) => handleViewUserProfile(userId, Page.PostDetail)}
            />
        );
      default:
        return user && <HomeScreen user={user} onStartBooking={handleStartBooking} onViewNotifications={() => handleOpenNotifications(Page.Home)} />;
    }
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  if (loading || showSplash) {
    return <SplashScreen />;
  }

  if (!authUser) {
    return <LoginScreen onLogin={() => {}} />;
  }

  const showBottomNav = ![
    Page.BookingFlow, Page.Confirmation, Page.Notifications, Page.Settings, 
    /* Page.MyWallet, */ Page.HelpCenter, Page.BookingTicket, Page.EditProfile, 
    Page.ChangePassword, Page.AboutUs, Page.TermsOfService, Page.PrivacyPolicy, 
    Page.TournamentRegistration, Page.TournamentConfirmation, Page.TournamentRegistrationFailed, Page.TournamentRegistrationDetail, /* Page.Referral, Page.Rewards, */ 
    Page.CoachProfile, Page.CoachBookingFlow, Page.CoachBookingConfirmation, Page.UserProfile,
    Page.TournamentBracket, Page.TournamentResults, Page.ChallengePlayer, Page.ChallengeConfirmation,
    Page.AdminDashboard, Page.AdminTournaments, Page.AdminTournamentDetail, Page.AdminCommunity,
    Page.PostDetail
  ].includes(activePage);

  return (
    <div className="bg-(--background) font-sans">
       <div className="relative mx-auto max-w-md w-full bg-(--background)">
        <main>{renderActivePage()}</main>
        {showBottomNav && (
          <BottomNav activePage={activePage} setActivePage={setActivePage} />
        )}
       </div>
    </div>
  );
};

export default App;