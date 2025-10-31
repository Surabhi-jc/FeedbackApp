class Api::SessionsController < ApplicationController
  skip_before_action :verify_authenticity_token
  def send_otp
    phone = params[:phone_number]

    if phone.blank?
      render json: { error: 'Phone number is required' }, status: :bad_request
      return
    end

    user = User.find_or_create_by(phone_number: phone)

    otp = rand(100000..999999).to_s
    user.update(otp_code: otp, otp_expires_at: 10.minutes.from_now)


    render json: { message: 'OTP sent successfully'}
  end

  def verify_otp
    phone_number = params[:phone_number]
    otp_code = params[:otp_code]

    user = User.find_by(phone_number: phone_number)

    if user.nil?
      render json: { error: 'User not found' }, status: :not_found
    elsif user.otp_expires_at < Time.current
      render json: { error: 'OTP expired' }, status: :unprocessable_entity
    elsif user.otp_code != otp_code
      render json: { error: 'Invalid OTP' }, status: :unauthorized
    else

      user.update(otp_code: nil, otp_expires_at: nil)

      render json: { message: 'OTP verified successfully', is_admin: user.is_admin,
                     user_id: user.id }, status: :ok
    end
  end

end
