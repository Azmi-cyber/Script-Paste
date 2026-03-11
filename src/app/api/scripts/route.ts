import { NextResponse } from 'next/server';
import { initialScripts, Script } from '@/data/scripts';

// In-memory store for scripts (resets on server restart)
// For production, you'd want to use a database
let scripts: Script[] = [...initialScripts];

export async function GET() {
  // Simulate network delay for loading animation
  await new Promise(resolve => setTimeout(resolve, 500));
  return NextResponse.json(scripts);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, monetizationLink, monetizationType, thumbnailUrl } = body;

    // Validate required fields
    if (!name || !monetizationLink || !monetizationType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate monetization type
    if (!['linkvertise', 'safelinku', 'lootlabs'].includes(monetizationType)) {
      return NextResponse.json(
        { error: 'Invalid monetization type' },
        { status: 400 }
      );
    }

    const newScript: Script = {
      id: Date.now().toString(),
      name,
      monetizationLink,
      monetizationType,
      thumbnailUrl: thumbnailUrl || '',
      createdAt: new Date().toISOString(),
    };

    scripts = [newScript, ...scripts];

    return NextResponse.json(newScript, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Script ID is required' },
        { status: 400 }
      );
    }

    const scriptIndex = scripts.findIndex(s => s.id === id);
    
    if (scriptIndex === -1) {
      return NextResponse.json(
        { error: 'Script not found' },
        { status: 404 }
      );
    }

    scripts = scripts.filter(s => s.id !== id);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}
