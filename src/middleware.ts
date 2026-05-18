import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Extract the user session from Supabase
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()

  // Define protected route patterns
  const isDashboardRoute = url.pathname.startsWith('/dashboard')
  const isInstructorRoute = url.pathname.startsWith('/dashboard/instructor')
  const isAdminRoute = url.pathname.startsWith('/admin')

  // If there's no user and they are trying to access a protected route, redirect to login
  if (!user && (isDashboardRoute || isAdminRoute)) {
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Role-based protection
  if (user && (isDashboardRoute || isInstructorRoute || isAdminRoute)) {
    // 1. Check user_metadata first as a fast path
    let role = user.user_metadata?.role || 'student';

    // 2. Fetch the actual role from 'profiles' to ensure it's up to date (especially for manually set admins)
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
    if (profile && profile.role) {
      role = profile.role;
    }

    if (isAdminRoute && role !== 'admin') {
      const isEvaluationRoute = url.pathname.includes('/evaluations');
      if (role === 'instructor' && isEvaluationRoute) {
        // Allow instructors to access evaluation routes
        return supabaseResponse;
      }

      if (role === 'instructor') {
        url.pathname = '/dashboard/instructor';
        return NextResponse.redirect(url);
      }
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }

    if (isInstructorRoute && role === 'student') {
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }

    // Prevent Admin from accessing student/instructor dashboard
    if ((isDashboardRoute && url.pathname === '/dashboard') || isInstructorRoute) {
      if (role === 'admin') {
        url.pathname = '/admin';
        return NextResponse.redirect(url);
      }
    }
  }

  // NOTE FOR PHASE 4: Anti-Piracy Concurrency Check will be injected here.
  // Example logic we will add later:
  // if (user) {
  //   const { data: session } = await supabase.from('active_sessions').select('id').eq('user_id', user.id).single();
  //   if (!session || session.device_fingerprint !== current_device) {
  //      await supabase.auth.signOut();
  //      return NextResponse.redirect('/login?error=concurrent');
  //   }
  // }

  return supabaseResponse
}

// Ensure middleware runs only on specific paths (excluding static files, images, api routes)
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
