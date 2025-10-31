class CreateUsers < ActiveRecord::Migration[8.0]
  def change
    create_table :users do |t|
      t.string :phone_number, null: false
      t.string :name
      t.string :email
      t.string :otp_code
      t.datetime :otp_expires_at
      t.boolean :is_admin, default: false, null: false

      t.timestamps
    end

    add_index :users, :phone_number, unique: true
  end
end
