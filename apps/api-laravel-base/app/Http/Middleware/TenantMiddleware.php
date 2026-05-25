<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class TenantMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || !$user->tenant_id) {
            return response()->json(['message' => 'Tenant requis.'], 403);
        }

        if (!$user->tenant->is_active) {
            return response()->json(['message' => 'Compte entreprise désactivé.'], 403);
        }

        // Le TenantScope Eloquent utilise auth()->user()->tenant_id automatiquement
        return $next($request);
    }
}
