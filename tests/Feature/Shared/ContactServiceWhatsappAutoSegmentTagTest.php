<?php

namespace Tests\Feature\Shared;

use App\Models\Workspace;
use App\Modules\Shared\Models\Contact;
use App\Modules\Shared\Models\ContactTag;
use App\Modules\Shared\Models\Segment;
use App\Modules\Shared\Services\ContactService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContactServiceWhatsappAutoSegmentTagTest extends TestCase
{
    use RefreshDatabase;

    private function service(): ContactService
    {
        return app(ContactService::class);
    }

    public function test_new_whatsapp_inbound_contact_gets_new_segment_and_tag(): void
    {
        $workspace = Workspace::factory()->create();

        $contact = $this->service()->upsert($workspace->id, [
            'phone_e164' => '+15550001111',
            'source' => 'whatsapp_inbound',
        ]);

        $this->assertDatabaseHas('segments', [
            'workspace_id' => $workspace->id,
            'name' => 'New',
            'type' => 'static',
        ]);
        $this->assertDatabaseHas('contact_tags', [
            'workspace_id' => $workspace->id,
            'name' => 'WhatsApp Direct Inquiry',
        ]);

        $segment = Segment::where('workspace_id', $workspace->id)->where('name', 'New')->sole();
        $tag = ContactTag::where('workspace_id', $workspace->id)->where('name', 'WhatsApp Direct Inquiry')->sole();

        $this->assertTrue($contact->segments()->whereKey($segment->id)->exists());
        $this->assertTrue($contact->tags()->whereKey($tag->id)->exists());
        $this->assertSame(1, $segment->fresh()->contact_count);
    }

    public function test_second_inbound_message_from_same_contact_does_not_duplicate_segment_or_tag(): void
    {
        $workspace = Workspace::factory()->create();

        $this->service()->upsert($workspace->id, [
            'phone_e164' => '+15550002222',
            'source' => 'whatsapp_inbound',
        ]);
        $contact = $this->service()->upsert($workspace->id, [
            'phone_e164' => '+15550002222',
            'source' => 'whatsapp_inbound',
            'first_name' => 'Updated',
        ]);

        $this->assertSame(1, Segment::where('workspace_id', $workspace->id)->where('name', 'New')->count());
        $this->assertSame(1, ContactTag::where('workspace_id', $workspace->id)->where('name', 'WhatsApp Direct Inquiry')->count());
        $this->assertSame(1, $contact->segments()->count());
        $this->assertSame(1, $contact->tags()->count());
    }

    public function test_existing_contact_contacted_via_whatsapp_is_not_segmented_or_tagged(): void
    {
        $workspace = Workspace::factory()->create();

        $existing = Contact::factory()->create([
            'workspace_id' => $workspace->id,
            'phone_e164' => '+15550003333',
            'source' => 'import',
        ]);

        $contact = $this->service()->upsert($workspace->id, [
            'phone_e164' => '+15550003333',
            'source' => 'whatsapp_inbound',
        ]);

        $this->assertSame($existing->id, $contact->id);
        $this->assertDatabaseMissing('segments', ['workspace_id' => $workspace->id, 'name' => 'New']);
        $this->assertDatabaseMissing('contact_tags', ['workspace_id' => $workspace->id, 'name' => 'WhatsApp Direct Inquiry']);
    }

    public function test_workspace_with_existing_new_segment_and_tag_reuses_them(): void
    {
        $workspace = Workspace::factory()->create();
        $segment = Segment::create(['workspace_id' => $workspace->id, 'name' => 'New', 'type' => 'static', 'rules_json' => []]);
        $tag = ContactTag::create(['workspace_id' => $workspace->id, 'name' => 'WhatsApp Direct Inquiry']);

        $this->service()->upsert($workspace->id, [
            'phone_e164' => '+15550004444',
            'source' => 'whatsapp_inbound',
        ]);

        $this->assertSame(1, Segment::where('workspace_id', $workspace->id)->where('name', 'New')->count());
        $this->assertSame(1, ContactTag::where('workspace_id', $workspace->id)->where('name', 'WhatsApp Direct Inquiry')->count());
        $this->assertSame($segment->id, Segment::where('workspace_id', $workspace->id)->where('name', 'New')->sole()->id);
        $this->assertSame($tag->id, ContactTag::where('workspace_id', $workspace->id)->where('name', 'WhatsApp Direct Inquiry')->sole()->id);
    }

    public function test_two_workspaces_get_their_own_new_segment_and_tag(): void
    {
        $workspaceA = Workspace::factory()->create();
        $workspaceB = Workspace::factory()->create();

        $contactA = $this->service()->upsert($workspaceA->id, [
            'phone_e164' => '+15550005555',
            'source' => 'whatsapp_inbound',
        ]);
        $contactB = $this->service()->upsert($workspaceB->id, [
            'phone_e164' => '+15550006666',
            'source' => 'whatsapp_inbound',
        ]);

        $segmentA = Segment::where('workspace_id', $workspaceA->id)->where('name', 'New')->sole();
        $segmentB = Segment::where('workspace_id', $workspaceB->id)->where('name', 'New')->sole();

        $this->assertNotSame($segmentA->id, $segmentB->id);
        $this->assertTrue($contactA->segments()->whereKey($segmentA->id)->exists());
        $this->assertFalse($contactA->segments()->whereKey($segmentB->id)->exists());
        $this->assertTrue($contactB->segments()->whereKey($segmentB->id)->exists());
    }

    public function test_contact_created_from_non_whatsapp_source_is_not_segmented_or_tagged(): void
    {
        $workspace = Workspace::factory()->create();

        $contact = $this->service()->upsert($workspace->id, [
            'phone_e164' => '+15550007777',
            'source' => 'import',
        ]);

        $this->assertTrue($contact->wasRecentlyCreated);
        $this->assertDatabaseMissing('segments', ['workspace_id' => $workspace->id, 'name' => 'New']);
        $this->assertDatabaseMissing('contact_tags', ['workspace_id' => $workspace->id, 'name' => 'WhatsApp Direct Inquiry']);
    }
}
