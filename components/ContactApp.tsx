import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "CONTACTS";

interface Contact {
  id: string;
  name: string;
  phone: string;
  email?: string;
}

export default function ContactApp() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // modal xác nhận xoá
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);

  // Load dữ liệu khi mở app
  useEffect(() => {
    const loadContacts = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) setContacts(JSON.parse(stored));
      } catch (err) {
      }
    };
    loadContacts();
  }, []);

  // Lưu danh bạ xuống AsyncStorage
  const saveContacts = async (data: Contact[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
    }
  };

  // Mở modal thêm mới
  const openAddModal = () => {
    setEditingContact(null);
    setName("");
    setPhone("");
    setEmail("");
    setModalVisible(true);
  };

  // Mở modal sửa
  const openEditModal = (contact: Contact) => {
    setEditingContact(contact);
    setName(contact.name);
    setPhone(contact.phone);
    setEmail(contact.email || "");
    setModalVisible(true);
  };

  // Lưu liên hệ (thêm/sửa)
  const handleSave = () => {
    if (!name.trim() || !phone.trim()) {
      return;
    }

    if (editingContact) {
      // Sửa
      const updated = contacts.map((c) =>
        c.id === editingContact.id ? { ...c, name, phone, email } : c
      );
      setContacts(updated);
      saveContacts(updated);
    } else {
      // Thêm mới
      const newContact: Contact = {
        id: Date.now().toString(),
        name,
        phone,
        email,
      };
      const updated = [...contacts, newContact];
      setContacts(updated);
      saveContacts(updated);
    }

    setModalVisible(false);
  };

  // Mở confirm xoá
  const openConfirmDelete = (contact: Contact) => {
    setDeleteTarget(contact);
    setConfirmVisible(true);
  };

  // Xác nhận xoá
  const confirmDelete = () => {
    if (!deleteTarget) return;
    const updated = contacts.filter((c) => c.id !== deleteTarget.id);
    setContacts(updated);
    saveContacts(updated);
    setConfirmVisible(false);
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Danh bạ</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
          <Text style={styles.addText}>THÊM MỚI</Text>
        </TouchableOpacity>
      </View>

      {/* Danh sách */}
      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => openEditModal(item)}
          >
            <Text style={styles.contactName}>{item.name}</Text>
            <Text style={styles.contactPhone}>{item.phone}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Danh bạ của bạn trống.</Text>
        }
      />

      {/* Modal Thêm/Sửa */}
      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingContact ? "Sửa Liên hệ" : "Thêm Liên hệ mới"}
            </Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.closeBtn}>ĐÓNG</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Tên"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Số điện thoại"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Email (không bắt buộc)"
            value={email}
            onChangeText={setEmail}
          />

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveText}>LƯU</Text>
          </TouchableOpacity>

          {editingContact && (
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => openConfirmDelete(editingContact)}
            >
              <Text style={styles.deleteText}>XÓA LIÊN HỆ</Text>
            </TouchableOpacity>
          )}
        </View>
      </Modal>

      {/* Confirm Modal */}
      <Modal visible={confirmVisible} transparent animationType="fade">
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmText}>
              Bạn có chắc muốn xoá "{deleteTarget?.name}"?
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: "#ccc" }]}
                onPress={() => setConfirmVisible(false)}
              >
                <Text>HỦY</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, { backgroundColor: "red" }]}
                onPress={confirmDelete}
              >
                <Text style={{ color: "#fff" }}>XÓA</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  title: { fontSize: 20, fontWeight: "bold" },
  addBtn: {
    backgroundColor: "#007bff",
    padding: 8,
    borderRadius: 4,
  },
  addText: { color: "#fff", fontWeight: "bold" },
  contactItem: {
    backgroundColor: "#fff",
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#dadada",
  },
  contactName: { fontSize: 16, fontWeight: "bold" },
  contactPhone: { color: "#555" },
  empty: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "#888",
  },
  modal: { flex: 1, padding: 16, backgroundColor: "#fff" },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold" },
  closeBtn: { color: "blue" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginVertical: 8,
  },
  saveBtn: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 6,
    marginTop: 12,
  },
  saveText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  deleteBtn: {
    backgroundColor: "red",
    padding: 12,
    borderRadius: 6,
    marginTop: 12,
  },
  deleteText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  confirmOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  confirmBox: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: 300,
  },
  confirmText: { fontSize: 16, textAlign: "center", marginBottom: 20 },
  confirmActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  confirmBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
    marginHorizontal: 5,
  },
});
