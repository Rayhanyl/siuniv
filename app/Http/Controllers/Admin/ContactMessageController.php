<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Traits\AppliesTableQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactMessageController extends Controller
{
    use AppliesTableQuery;

    public function index(Request $request): Response
    {
        $query = ContactMessage::query();

        if ($request->filled('is_read') && in_array($request->input('is_read'), ['0', '1'], true)) {
            $query->where('is_read', (bool) $request->input('is_read'));
        }

        $this->applyTableQuery(
            $query,
            $request,
            ['name', 'email', 'subject', 'message'],
            [
                'id' => 'id',
                'name' => 'name',
                'subject' => 'subject',
                'is_read' => 'is_read',
                'created_at' => 'created_at',
            ],
            'created_at',
            'desc',
        );

        return Inertia::render('Admin/Cms/ContactMessages', [
            'messages' => $query->paginate($this->resolvePerPage($request))->withQueryString(),
            'filters' => $request->only(['search', 'is_read', 'sort', 'direction', 'per_page']),
        ]);
    }

    public function toggleRead(ContactMessage $contactMessage): RedirectResponse
    {
        $contactMessage->update([
            'is_read' => ! $contactMessage->is_read,
        ]);

        flashMessage(
            $contactMessage->is_read
                ? 'Pesan ditandai sudah dibaca.'
                : 'Pesan ditandai belum dibaca.',
        );

        return redirect()->route('admin.cms.contact-messages.index');
    }

    public function destroy(ContactMessage $contactMessage): RedirectResponse
    {
        $contactMessage->delete();

        flashMessage(MessageType::DELETED->message('pesan kontak'));

        return redirect()->route('admin.cms.contact-messages.index');
    }
}
