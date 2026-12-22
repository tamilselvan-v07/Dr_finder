<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Users Table
        Schema::create('users', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('role'); // patient, doctor, nurse, admin
            $table->string('phone')->nullable();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        // Doctors Table (Canonical DOC_101 to DOC_112)
        Schema::create('doctors', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->string('specialty');
            $table->string('hospital');
            $table->string('district');
            $table->decimal('rating', 3, 2)->default(4.8);
            $table->integer('experience_years')->default(10);
            $table->string('status')->default('AVAILABLE'); // AVAILABLE, BUSY, IN_CONSULTATION, ON_BREAK, OFFLINE
            $table->string('masked_phone')->nullable();
            $table->timestamps();
        });

        // Facilities Table (38 HQ Hospitals, 35 Blood Banks, 6 Diagnostic Labs, 4 Pharmacies, 3 Eye Centers, 3 Ambulance bases)
        Schema::create('facilities', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->string('type'); // Hospital, BloodBank, Diagnostic, Pharmacy, EyeCare, Ambulance
            $table->string('district');
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->string('status')->default('24/7 OPEN');
            $table->string('contact_phone')->nullable();
            $table->timestamps();
        });

        // Appointments Table
        Schema::create('appointments', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('patient_id');
            $table->string('patient_name');
            $table->string('doctor_id');
            $table->string('doctor_name');
            $table->string('status')->default('PENDING'); // PENDING, CONFIRMED, COMPLETED, CANCELLED, REJECTED
            $table->string('date');
            $table->string('time_slot');
            $table->text('reason')->nullable();
            $table->timestamps();
        });

        // Telemedicine Calls Table
        Schema::create('telemedicine_calls', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('room_id');
            $table->string('caller_id');
            $table->string('caller_name');
            $table->string('recipient_id');
            $table->string('recipient_name');
            $table->string('call_type')->default('video');
            $table->string('status')->default('RINGING'); // RINGING, ACCEPTED, REJECTED, MISSED, CANCELLED, COMPLETED
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->timestamps();
        });

        // Push Devices Table
        Schema::create('push_devices', function (Blueprint $table) {
            $table->id();
            $table->string('user_id');
            $table->string('device_id');
            $table->string('platform')->default('web');
            $table->text('push_token');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('push_devices');
        Schema::dropIfExists('telemedicine_calls');
        Schema::dropIfExists('appointments');
        Schema::dropIfExists('facilities');
        Schema::dropIfExists('doctors');
        Schema::dropIfExists('users');
    }
};
