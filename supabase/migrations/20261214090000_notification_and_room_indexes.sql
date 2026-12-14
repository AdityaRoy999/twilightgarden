-- NotificationContext counts unread rows and marks that same subset as read.
CREATE INDEX IF NOT EXISTS notifications_unread_user_idx
  ON public.notifications (user_id) WHERE is_read = false;

-- Games shows every waiting room hosted by the other member.
CREATE INDEX IF NOT EXISTS game_sessions_waiting_host_idx
  ON public.game_sessions (couple_id, player_x) INCLUDE (game_type)
  WHERE engine_version = 3 AND status = 'waiting';

-- Match open_private_game's predicate so completed rooms never need scanning.
CREATE INDEX IF NOT EXISTS game_sessions_open_room_idx
  ON public.game_sessions (couple_id, game_type, created_at DESC)
  WHERE engine_version = 3 AND status NOT IN ('ended', 'finished', 'completed');
