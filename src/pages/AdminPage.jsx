import React, { useState } from 'react';
import { ShieldCheck, Star, Trash2, Check, X, Plus, Ban, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import UserAvatar from '../components/UserAvatar';
import VerifiedBadge, { formatCount } from '../components/VerifiedBadge';

export default function AdminPage() {
  const {
    currentUser,
    users,
    recipes,
    categories,
    reports,
    comments,
    resolveReport,
    toggleHideComment,
    toggleFeaturedRecipe,
    deleteRecipe,
    toggleSuspendUser,
    toggleVerified,
    addCategory,
    setAuthModalOpen,
  } = useApp();

  const [tab, setTab] = useState('reports');
  const [catName, setCatName] = useState('');
  const [catGroup, setCatGroup] = useState('beverage');
  const [userQuery, setUserQuery] = useState('');
  const [userFilter, setUserFilter] = useState('all');

  if (currentUser?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-caramel-dark" />
        <h1 className="mt-3 font-display text-3xl font-bold text-espresso">Administrator Access Required</h1>
        <p className="mt-2 text-sm text-coffee">
          Sign in with your administrator email (kareumdevsupport@gmail.com) to access moderation tools.
        </p>
        <button
          onClick={() => setAuthModalOpen(true)}
          className="mt-5 rounded-full bg-espresso px-6 py-2.5 text-sm font-semibold text-cream"
        >
          Switch Account
        </button>
      </div>
    );
  }

  // ---- user stats / outstanding detection ----
  const usersWithStats = users.map((u) => {
    const mine = recipes.filter((r) => r.authorId === u.id && !r.isOfficial);
    const likes = mine.reduce((a, r) => a + (r.likes?.length || 0), 0);
    const rated = mine.filter((r) => r.ratingCount > 0);
    const rating = rated.length ? Number((rated.reduce((a, r) => a + r.rating, 0) / rated.length).toFixed(1)) : 0;
    const strong = mine.length >= 2 && likes >= 5 && rating >= 4.0;
    const popular = mine.length >= 1 && u.followerCount >= 100;
    const outstanding = !u.verified && !u.isSuspended && (strong || popular);
    return { ...u, stats: { recipes: mine.length, likes, rating, outstanding } };
  });
  const eligibleCount = usersWithStats.filter((u) => u.stats.outstanding).length;
  const q = userQuery.trim().toLowerCase().replace(/^@/, '');
  const visibleUsers = usersWithStats
    .filter((u) => {
      if (userFilter === 'eligible' && !u.stats.outstanding) return false;
      if (userFilter === 'verified' && !u.verified) return false;
      if (userFilter === 'unverified' && u.verified) return false;
      if (userFilter === 'suspended' && !u.isSuspended) return false;
      if (!q) return true;
      return [u.displayName, u.username, u.email, u.role].some((v) => (v || '').toLowerCase().includes(q));
    })
    .sort((a, b) => Number(b.stats.outstanding) - Number(a.stats.outstanding));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-caramel-dark">Moderation & Management</span>
          <h1 className="font-display text-3xl font-bold text-espresso">Administrator Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {['reports', 'recipes', 'categories', 'users', 'comments'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                tab === t ? 'bg-espresso text-cream' : 'bg-white text-espresso hover:bg-cream-dark'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-espresso/10 bg-white p-6 shadow-soft">
        {tab === 'reports' && (
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-espresso">Reported Content ({reports.length})</h2>
            {reports.map((rep) => (
              <div key={rep.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-cream-light p-4">
                <div>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-rose-700">
                    {rep.targetType} • {rep.status}
                  </span>
                  <p className="mt-1 text-sm font-bold text-espresso">{rep.reason}</p>
                  <p className="text-xs text-coffee">Target ID: {rep.targetId} {rep.details && `• ${rep.details}`}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => resolveReport(rep.id, 'resolved')}
                    className="inline-flex items-center gap-1 rounded-full bg-sage-dark px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <Check className="h-3.5 w-3.5" /> Resolve
                  </button>
                  <button
                    onClick={() => resolveReport(rep.id, 'dismissed')}
                    className="inline-flex items-center gap-1 rounded-full bg-cream-dark px-3.5 py-1.5 text-xs font-semibold text-espresso"
                  >
                    <X className="h-3.5 w-3.5" /> Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'recipes' && (
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-espresso">Manage Recipes ({recipes.length})</h2>
            {recipes.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-cream-light p-3.5">
                <div className="flex items-center gap-3">
                  <img src={r.coverImage} alt="" className="h-12 w-12 rounded-xl object-cover" />
                  <div>
                    <p className="text-sm font-bold text-espresso">{r.title}</p>
                    <p className="text-xs text-coffee">
                      {r.isOfficial ? 'Official' : 'Community'} • {r.difficulty}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleFeaturedRecipe(r.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      r.isFeatured ? 'bg-caramel text-white' : 'bg-white text-espresso'
                    }`}
                  >
                    <Star className="h-3.5 w-3.5" /> {r.isFeatured ? 'Featured' : 'Feature'}
                  </button>
                  <button
                    onClick={() => deleteRecipe(r.id)}
                    className="rounded-full bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                    title="Remove recipe"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'categories' && (
          <div>
            <h2 className="font-display text-xl font-bold text-espresso">
              Recipe Categories ({categories.length})
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (addCategory({ name: catName, group: catGroup })) setCatName('');
              }}
              className="mt-4 flex flex-wrap gap-2"
            >
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="New category name..."
                className="flex-1 rounded-2xl border border-espresso/15 bg-cream-light px-4 py-2 text-sm"
              />
              <select
                value={catGroup}
                onChange={(e) => setCatGroup(e.target.value)}
                className="rounded-2xl border border-espresso/15 bg-cream-light px-4 py-2 text-sm"
              >
                <option value="beverage">Beverage</option>
                <option value="food">Food</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-2xl bg-espresso px-5 py-2 text-sm font-semibold text-cream"
              >
                <Plus className="h-4 w-4" /> Add Category
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-2">
              {categories.map((c) => (
                <span key={c.id} className="rounded-full bg-cream px-3.5 py-1.5 text-xs font-semibold text-espresso">
                  {c.name} <span className="text-coffee">({c.group})</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-espresso">
              Users ({visibleUsers.length}/{users.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee" />
                <input
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Search by name, @username, email or role..."
                  className="w-full rounded-full border border-espresso/15 py-2.5 pl-10 pr-4 text-sm outline-none"
                />
              </div>
              {[
                ['all', 'All'],
                ['eligible', `Eligible (${eligibleCount})`],
                ['verified', 'Verified'],
                ['unverified', 'Not verified'],
                ['suspended', 'Suspended'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setUserFilter(key)}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold ${
                    userFilter === key ? 'bg-espresso text-cream' : 'bg-white text-espresso'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-coffee">
              <Sparkles className="mr-1 inline h-3 w-3 text-amber-500" />
              Outstanding = not yet verified, with 2+ published recipes, 5+ likes and a 4.0+ average rating (or 100+
              followers with a published recipe).
            </p>
            {visibleUsers.length === 0 && <p className="py-6 text-center text-sm text-coffee">No users match your search.</p>}
            {visibleUsers.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream-light p-3.5">
                <div className="flex items-center gap-3">
                  <UserAvatar user={u} size="md" />
                  <div>
                    <p className="flex items-center gap-1 text-sm font-bold text-espresso">
                      {u.displayName} <VerifiedBadge user={u} />
                      {u.stats.outstanding && (
                        <span className="ml-1.5 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                          <Sparkles className="h-3 w-3" /> Outstanding • eligible
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-coffee">
                      {u.stats.recipes} recipes • {u.stats.likes} likes • ★ {u.stats.rating || '-'} •{' '}
                      {formatCount(u.followerCount)} followers
                    </p>
                    <p className="text-xs text-coffee">
                      @{u.username} • {u.role} {u.isSuspended && '• SUSPENDED'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                {u.email?.toLowerCase() !== 'kareumdevsupport@gmail.com' && (
                  <button
                    onClick={() => toggleVerified(u.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      u.verified ? 'bg-sky-500 text-white' : 'bg-white text-sky-600'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" /> {u.verified ? 'Verified' : 'Verify'}
                  </button>
                )}
                {u.id !== currentUser.id && (
                  <button
                    onClick={() => toggleSuspendUser(u.id)}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-600"
                  >
                    <Ban className="h-3.5 w-3.5" /> {u.isSuspended ? 'Restore' : 'Suspend'}
                  </button>
                )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'comments' && (
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-espresso">Comments ({comments.length})</h2>
            {comments.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-4 rounded-2xl bg-cream-light p-3.5">
                <div>
                  <p className="text-xs font-semibold text-espresso">{c.body}</p>
                  <p className="text-[11px] text-coffee">Recipe: {c.recipeId} • {c.isHidden ? 'Hidden' : 'Visible'}</p>
                </div>
                <button
                  onClick={() => toggleHideComment(c.id)}
                  className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-espresso"
                >
                  {c.isHidden ? 'Unhide' : 'Hide'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
